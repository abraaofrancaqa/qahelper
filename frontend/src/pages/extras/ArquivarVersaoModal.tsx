import { useEffect, useState } from "react";
import { Modal } from "../../components/Modal";
import { arquivarVersao, dependenciasDaVersao } from "../../services/versoesApi";
import type { Versao, VersaoDependencias } from "../../types/versao";
import { mensagemDe } from "../../utils/erros";

interface Props {
  versao: Versao;
  onFechar: () => void;
  onArquivada: (versao: Versao) => void;
}

export function ArquivarVersaoModal({ versao, onFechar, onArquivada }: Props) {
  const [deps, setDeps] = useState<VersaoDependencias | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let cancelado = false;
    dependenciasDaVersao(versao.id)
      .then((d) => !cancelado && setDeps(d))
      .catch((e) => !cancelado && setErro(mensagemDe(e)));
    return () => {
      cancelado = true;
    };
  }, [versao.id]);

  async function confirmar() {
    setSalvando(true);
    setErro(null);
    try {
      onArquivada(await arquivarVersao(versao.id));
    } catch (e) {
      setErro(mensagemDe(e));
      setSalvando(false);
    }
  }

  return (
    <Modal titulo="Arquivar versão" onFechar={onFechar}>
      <div className="space-y-3 px-5 py-4 text-sm text-neutral-300">
        <p>
          Arquivar <strong className="text-white">{versao.sistemaSigla} {versao.codigoVersao}</strong> tira a versão dos
          novos cadastros e das listas padrão. Nada é excluído: ela continua nos filtros históricos e na exportação JSON.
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
          {salvando ? "Arquivando…" : "Arquivar versão"}
        </button>
      </div>
    </Modal>
  );
}
