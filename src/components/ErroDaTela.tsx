import { useRouteError } from "react-router";
import { RotateCcw } from "lucide-react";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";

/** No lugar da tela que não abriu. O texto do erro fica pequeno embaixo, para um print ajudar a achar a causa. */
export function ErroDaTela() {
  const erro = useRouteError();
  const texto = erro instanceof Error ? erro.message : String((erro as { statusText?: string } | null)?.statusText ?? erro);
  return (
    <div className="mx-auto max-w-lg p-4">
      <EmptyState
        icon="🔌"
        title="Esta tela não abriu"
        message="Pode ser a internet ou uma atualização do site. O que já foi salvo continua salvo."
        action={
          <Button onClick={() => window.location.reload()}>
            <RotateCcw className="size-4" /> Tentar de novo
          </Button>
        }
      />
      <p className="mt-3 break-words text-center text-[11px] text-mut">{texto}</p>
    </div>
  );
}
