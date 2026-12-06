import type { Scene } from "@/lib/class-one-lessons";

/** Small classroom drawings made only from familiar objects and situations; never reveals the answer in text. */
export function ClassOneScene({ scene, large = false }: { scene: Scene; large?: boolean }) {
  return (
    <figure
      aria-label="Imagem da pergunta"
      className={`relative flex w-full items-center justify-center overflow-hidden rounded-3xl border-2 border-primary/20 bg-secondary ${large ? "min-h-52" : "min-h-32"}`}
    >
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-primary/10" aria-hidden="true" />
      <div
        className={`relative flex items-center justify-center ${scene.near === false ? "gap-8" : "gap-3"}`}
        aria-hidden="true"
      >
        {scene.icons.map((icon, index) => (
          <span
            key={`${icon}-${index}`}
            className={`${large ? "text-6xl" : "text-4xl"} leading-none drop-shadow-sm ${scene.near === false && index === scene.icons.length - 1 ? "scale-75" : ""}`}
          >
            {icon}
          </span>
        ))}
      </div>
      {scene.near === true && (
        <span className="absolute bottom-2 right-3 text-2xl" aria-hidden="true">
          🤏
        </span>
      )}
    </figure>
  );
}
