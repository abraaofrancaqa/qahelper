import { useEffect, useState } from "react";
import { Modal } from "../../components/Modal";
import { dependenciasDoMembro, inativarMembro } from "../../services/membrosApi";
import type { Membro, MembroDependencias } from "../../types/membro";
import { mensagemDe } from "../../utils/erros";

interface Props {
  membro: Membro;
  onFechar: () => void;
  onInativado: (membro: Membro) => void;
}

export function InativarMembroModal({ membro, onFechar, onInativado }: Props) {
  const [deps, setDeps] = useState<MembroDependencias | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let cancelado = false;
    dependenciasDoMembro(membro.id)
      .then((d) => !cancelado && setDeps(d))
      .catch((e) => !cancelado && setErro(mensagemDe(e)));
    return () => {
      cancelado = true;
    };
  }, [membro.id]);

  async function confirmar() {
    setSalvando(true);
    setErro(null);
    try {
      onInativado(await inativarMembro(membro.id));
    } catch (e) {
      setErro(mensagemDe(e));
      setSalvando(false);
    }
  }

  return (
    <Modal titulo="Inativar membro" onFechar={onFechar}>
      <div className="space-y-3 px-5 py-4 text-sm text-neutral-300">
        <p>
          Inativar <strong className="text-white">{membro.nome}</strong> remove o membro das novas atribuições e dos
          selects de responsável. Nada é excluído: a autoria do histórico e a exportação JSON continuam incluindo o membro.
        </p>

        {!deps && !erro && <p className="text-neutral-500">Verificando atribuições…</p>}
        {deps && deps.total === 0 && <p>Nenhuma atribuição registrada até agora.</p>}
        {deps && deps.total > 0 && (
          <div className="rounded-md border border-line bg-base px-3 py-2">
            <p className="mb-1 font-medium text-white">
              {deps.total} {deps.total === 1 ? "atribuição será preservada" : "atribuições serão preservadas"}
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
          {salvando ? "Inativando…" : "Inativar membro"}
        </button>
      </div>
    </Modal>
  );
}
