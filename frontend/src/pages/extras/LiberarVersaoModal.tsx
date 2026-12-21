import { useState } from "react";
import { Modal } from "../../components/Modal";
import { liberarVersao } from "../../services/versoesApi";
import type { Versao } from "../../types/versao";
import { hojeIso } from "../../utils/datas";
import { mensagemDe } from "../../utils/erros";

interface Props {
  versao: Versao;
  onFechar: () => void;
  onLiberada: (versao: Versao) => void;
}

export function LiberarVersaoModal({ versao, onFechar, onLiberada }: Props) {
  const [data, setData] = useState(hojeIso());
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function confirmar() {
    if (!data) {
      setErro("Informe a data de liberação");
      return;
    }
    setSalvando(true);
    setErro(null);
    try {
      onLiberada(await liberarVersao(versao.id, data));
    } catch (e) {
      setErro(mensagemDe(e));
      setSalvando(false);
    }
  }

  return (
    <Modal titulo="Liberar versão" onFechar={onFechar}>
      <div className="space-y-4 px-5 py-4 text-sm text-neutral-300">
        <p>
          Marcar <strong className="text-white">{versao.sistemaSigla} {versao.codigoVersao}</strong> como liberada
          registra a data de liberação. Depois disso, o status só muda por arquivamento.
        </p>
        <label className="block">
          <span className="mb-1 block font-medium text-neutral-200">Data de liberação</span>
          <input
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            className="rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100"
          />
        </label>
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
          disabled={salvando}
          className="rounded-md bg-ok px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {salvando ? "Liberando…" : "Liberar versão"}
        </button>
      </div>
    </Modal>
  );
}
