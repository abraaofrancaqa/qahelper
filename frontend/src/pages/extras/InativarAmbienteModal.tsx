import { useEffect, useState } from "react";
import { Modal } from "../../components/Modal";
import { dependenciasDoAmbiente, inativarAmbiente } from "../../services/ambientesApi";
import type { Ambiente, AmbienteDependencias } from "../../types/ambiente";
import { mensagemDe } from "../../utils/erros";

interface Props {
  ambiente: Ambiente;
  onFechar: () => void;
  onInativado: (ambiente: Ambiente) => void;
}

export function InativarAmbienteModal({ ambiente, onFechar, onInativado }: Props) {
  const [deps, setDeps] = useState<AmbienteDependencias | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let cancelado = false;
    dependenciasDoAmbiente(ambiente.id)
      .then((d) => !cancelado && setDeps(d))
      .catch((e) => !cancelado && setErro(mensagemDe(e)));
    return () => {
      cancelado = true;
    };
  }, [ambiente.id]);

  async function confirmar() {
    setSalvando(true);
    setErro(null);
    try {
      onInativado(await inativarAmbiente(ambiente.id));
    } catch (e) {
      setErro(mensagemDe(e));
      setSalvando(false);
    }
  }

  return (
    <Modal titulo="Inativar ambiente" onFechar={onFechar}>
      <div className="space-y-3 px-5 py-4 text-sm text-neutral-300">
        <p>
          Inativar <strong className="text-white">{ambiente.sistemaSigla} · {ambiente.codigo}</strong> tira o ambiente das
          novas execuções e das listas padrão. Nada é excluído: o histórico e a exportação JSON continuam incluindo o ambiente.
        </p>

        {!deps && !erro && <p className="text-neutral-500">Verificando vínculos…</p>}
        {deps && deps.total === 0 && <p>Nenhum vínculo registrado até agora.</p>}
        {deps && deps.total > 0 && (
          <div className="rounded-md border border-line bg-base px-3 py-2">
            <p className="mb-1 font-medium text-white">
              {deps.total} {deps.total === 1 ? "vínculo será preservado" : "vínculos serão preservados"}
            </p>
            <ul className="space-y-0.5">
              {deps.itens.map((i) => (
                <li key={i.nome}>
                  {i.nome}: {i.quantidade}
                </li>
              ))}
            </ul>
          </div>
        )}

        {erro && (
          <p role="alert" className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-rose-300">
            {erro}
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
        <button type="button" onClick={onFechar} className="rounded-md border border-line px-3 py-1.5 text-sm text-neutral-200 hover:bg-white/5">
          Cancelar
        </button>
        <button
          type="button"
          onClick={confirmar}
          disabled={!deps || salvando}
          className="rounded-md bg-danger px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {salvando ? "Inativando…" : "Inativar ambiente"}
        </button>
      </div>
    </Modal>
  );
}
