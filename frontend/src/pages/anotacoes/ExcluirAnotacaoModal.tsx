import { useState } from "react";
import { Modal } from "../../components/Modal";
import { excluirAnotacao } from "../../services/anotacoesAvulsasApi";
import type { AnotacaoAvulsa } from "../../types/anotacaoAvulsa";
import { mensagemDe } from "../../utils/erros";

interface Props {
  anotacao: AnotacaoAvulsa;
  onFechar: () => void;
  onExcluida: (anotacao: AnotacaoAvulsa) => void;
}

export function ExcluirAnotacaoModal({ anotacao, onFechar, onExcluida }: Props) {
  const [erro, setErro] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  async function confirmar() {
    setExcluindo(true);
    setErro(null);
    try {
      await excluirAnotacao(anotacao.id);
      onExcluida(anotacao);
    } catch (e) {
      setErro(mensagemDe(e));
      setExcluindo(false);
    }
  }

  return (
    <Modal titulo="Excluir anotação" onFechar={onFechar}>
      <div className="space-y-3 px-5 py-4 text-sm text-neutral-300">
        <p>
          Excluir <strong className="text-white">{anotacao.titulo}</strong>? Esta ação não pode ser desfeita.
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
          {excluindo ? "Excluindo…" : "Excluir anotação"}
        </button>
      </div>
    </Modal>
  );
}
