package br.com.qahelper.util;

import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Detecção de melhor esforço de segredos em texto livre (regra de segurança global: nada de senhas,
 * tokens ou Authorization: Bearer em campos Markdown). Não substitui revisão humana.
 */
public final class SegredoDetector {

    private record Padrao(String descricao, Pattern regex) {
    }

    private static final List<Padrao> PADROES = List.of(
            new Padrao("um token Bearer", Pattern.compile("(?i)\\bbearer\\s+[A-Za-z0-9._~+/=-]{16,}")),
            new Padrao("um JWT", Pattern.compile("\\beyJ[A-Za-z0-9_-]{8,}\\.[A-Za-z0-9_-]{8,}\\.[A-Za-z0-9_-]{8,}")),
            new Padrao("uma chave privada", Pattern.compile("-----BEGIN [A-Z ]*PRIVATE KEY-----")),
            new Padrao("uma chave de acesso AWS", Pattern.compile("\\bAKIA[0-9A-Z]{16}\\b")),
            new Padrao("um token do GitHub", Pattern.compile("\\bgh[pousr]_[A-Za-z0-9]{30,}")),
            new Padrao("credenciais embutidas em uma URL", Pattern.compile("(?i)https?://[^/\\s:@]+:[^/\\s@]+@")),
            new Padrao("uma senha, token ou chave com valor atribuído", Pattern.compile(
                    "(?i)\\b(?:password|passwd|senha|secret|segredo|token|api[_-]?key|apikey|client[_-]?secret)\\b"
                            + "[\"']?\\s*[:=]\\s*[\"']?(?=\\S*[\\d!@#$%^&*_+=/])\\S{8,}")));

    private SegredoDetector() {
    }

    /** Devolve a descrição do primeiro tipo de segredo encontrado, se houver. */
    public static Optional<String> detectar(String texto) {
        if (texto == null || texto.isBlank()) {
            return Optional.empty();
        }
        return PADROES.stream()
                .filter(p -> p.regex().matcher(texto).find())
                .map(Padrao::descricao)
                .findFirst();
    }
}
