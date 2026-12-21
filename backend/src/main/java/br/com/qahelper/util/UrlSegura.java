package br.com.qahelper.util;

import br.com.qahelper.exception.RegraNegocioException;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import java.util.Locale;

/** Valida URLs http(s) bem formadas e sem credenciais embutidas. */
public final class UrlSegura {

    private static final List<String> TRECHOS_SENSIVEIS_NA_QUERY = List.of(
            "token", "password", "passwd", "senha", "secret", "apikey", "api_key", "api-key", "key=",
            "auth", "signature", "credential", "access_key");

    private UrlSegura() {
    }

    public static void validar(String url, String campo) {
        if (url == null || url.isBlank()) {
            return;
        }
        URI uri;
        try {
            uri = new URI(url.trim());
        } catch (URISyntaxException e) {
            throw new RegraNegocioException("URL inválida", campo);
        }
        String esquema = uri.getScheme();
        boolean http = esquema != null && (esquema.equalsIgnoreCase("http") || esquema.equalsIgnoreCase("https"));
        if (!http || uri.getHost() == null) {
            throw new RegraNegocioException("Informe uma URL http ou https válida", campo);
        }
        String query = uri.getRawQuery() == null ? "" : uri.getRawQuery().toLowerCase(Locale.ROOT);
        boolean querySensivel = TRECHOS_SENSIVEIS_NA_QUERY.stream().anyMatch(query::contains);
        if (uri.getUserInfo() != null || querySensivel) {
            throw new RegraNegocioException("A URL não pode conter usuário, senha, token ou chave", campo);
        }
    }
}
