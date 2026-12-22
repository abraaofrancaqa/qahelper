import { useState } from "react";
import { Modal } from "../../components/Modal";
import { excluirAtividade } from "../../services/atividadesApi";
import type { Atividade } from "../../types/atividade";
import { mensagemDe } from "../../utils/erros";

interface Props {
  atividade: Atividade;
  onFechar: () => void;
  onExcluida: () => void;
}

export function ExcluirAtividadeModal({ atividade, onFechar, onExcluida }: Props) {
  const [erro, setErro] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  async function confirmar() {
    setExcluindo(true);
    setErro(null);
    try {
      await excluirAtividade(atividade.id);
      onExcluida();
    } catch (e) {
      setErro(mensagemDe(e)); // inclui o aviso de atividade vinculada a uma daily
      setExcluindo(false);
    }
  }

  return (
    <Modal titulo="Excluir atividade" onFechar={onFechar}>
      <div className="space-y-3 px-5 py-4 text-sm text-neutral-300">
        <p>
          Excluir <strong className="text-white">{atividade.titulo}</strong>? Esta ação não pode ser desfeita.
        </p>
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
          disabled={excluindo}
          className="rounded-md bg-danger px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {excluindo ? "Excluindo…" : "Excluir atividade"}
        </button>
      </div>
    </Modal>
  );
}
