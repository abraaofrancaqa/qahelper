package br.com.qahelper.exception;

public class ConflitoException extends RuntimeException {

    private final String campo;

    public ConflitoException(String mensagem, String campo) {
        super(mensagem);
        this.campo = campo;
    }

    public String getCampo() {
        return campo;
    }
}
