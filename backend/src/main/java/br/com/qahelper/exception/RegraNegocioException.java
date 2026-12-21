package br.com.qahelper.exception;

public class RegraNegocioException extends RuntimeException {

    private final String campo;

    public RegraNegocioException(String mensagem, String campo) {
        super(mensagem);
        this.campo = campo;
    }

    public String getCampo() {
        return campo;
    }
}
