import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { receiptMatches } from "./payment-ai";

type Read = { payer_name: string; amount: string; is_receipt: boolean };

async function readReceipt(bytes: Uint8Array, mime: string): Promise<Read | null> {
  const b64 = Buffer.from(bytes).toString("base64");
  const media = mime === "application/pdf"
    ? { type: "input_file" as const, filename: "comprovativo.pdf", file_data: `data:application/pdf;base64,${b64}` }
    : { type: "input_image" as const, detail: "high" as const, image_url: `data:${mime};base64,${b64}` };
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions: "Lês comprovativos de pagamento (M-Pesa, e-Mola, Pix, transferência bancária). Extrai o nome de quem PAGOU/ENVIOU o dinheiro (não o destinatário) e o valor pago, exatamente como aparecem. Se a imagem não for um comprovativo de pagamento, is_receipt=false.",
    input: [{ role: "user", content: [{ type: "input_text", text: "Lê este comprovativo." }, media] }],
    text: { format: { type: "json_schema", name: "receipt", strict: true, schema: { type: "object", additionalProperties: false, required: ["payer_name", "amount", "is_receipt"], properties: { payer_name: { type: "string" }, amount: { type: "string" }, is_receipt: { type: "boolean" } } } } },
  });
  let out = "";
  for await (const ev of stream) if (ev.type === "response.output_text.delta") out += ev.delta;
  try { return JSON.parse(out) as Read; } catch { return null; }
}

/** Returns the verdict; any failure means "wait for the administrator". */
export async function verifyReceipt(opts: { bytes: Uint8Array; mime: string; studentName: string; expected: string }) {
  try {
    const r = await readReceipt(opts.bytes, opts.mime);
    if (!r || !r.is_receipt) return { approved: false, note: "IA: não parece um comprovativo." };
    const m = receiptMatches(opts.studentName, r.payer_name, r.amount, opts.expected);
    return { approved: m.ok, note: `IA leu: ${r.payer_name || "?"} · ${r.amount || "?"}${m.ok ? "" : !m.nameOk ? " (nome não bate)" : " (valor não bate)"}` };
  } catch (e) {
    console.error("receipt AI failed", e instanceof GatewayError ? e.code : e);
    return { approved: false, note: "IA indisponível; verificação manual." };
  }
}
