import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdminRole } from "./admin";
import { grantSchema, manualPaymentSchema, whatsappSchema } from "./student-controls";
import { asPlan } from "./plans";

export const getMyContact = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("profiles").select("country, whatsapp").eq("id", context.userId).single();
  if (error) throw new Error("Não foi possível carregar o teu contacto.");
  return data;
});
export const saveWhatsApp = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => whatsappSchema.parse(i)).handler(async ({ context, data }) => {
  const { error } = await context.supabase.rpc("save_my_whatsapp", data.phone === null ? {} : { _phone: data.phone });
  if (error) throw new Error("Não foi possível guardar o WhatsApp. Tenta novamente.");
  return { saved: true };
});
export const getLessonAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [row, paid, admin] = await Promise.all([context.supabase.from("student_access").select("temporary_expires_at, free_from, free_to").eq("user_id", context.userId).maybeSingle(), context.supabase.rpc("my_paid_plan"), context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" })]);
  if (row.error || paid.error) throw new Error("Não foi possível verificar o acesso às aulas.");
  if (admin.data === true) return { temporaryExpiresAt: null, freeFrom: 0, freeTo: 9999, paidPlan: asPlan("advanced"), isAdmin: true };
  return { temporaryExpiresAt: row.data?.temporary_expires_at ?? null, freeFrom: row.data?.free_from ?? null, freeTo: row.data?.free_to ?? null, paidPlan: asPlan(paid.data), isAdmin: false };
});
export const recordManualPayment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => manualPaymentSchema.parse(i)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
  const { data: id, error } = await context.supabase.rpc("admin_manual_payment", { _user: data.userId, _plan: data.plan, _amount: data.amount, _commission: data.commission, _key: data.key });
  if (error) throw new Error("Não foi possível registar o pagamento. Confirma o valor e tenta novamente.");
  return { id };
});
export const grantStudentAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => grantSchema.parse(i)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
  const { error } = await context.supabase.rpc("admin_grant_access", { _user: data.userId, ...(data.until === null ? {} : { _until: data.until }), ...(data.from === null ? {} : { _from: data.from }), ...(data.to === null ? {} : { _to: data.to }) });
  if (error) throw new Error("Não foi possível guardar o acesso. Verifica as datas e a faixa de aulas.");
  return { saved: true };
});