package br.com.qahelper;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class QaHelperApplication {
    public static void main(String[] args) {
        SpringApplication.run(QaHelperApplication.class, args);
    }
}
