package com.pizzapetes.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Configuration
public class PasswordConfig {

    // Déclare un outil de hachage des mots de passe
    // que Spring pourra utiliser dans les autres classes
    @Bean
    public PasswordEncoder passwordEncoder() { //	Interface qui définit le mécanisme de hachage du mot de passe.
        return new BCryptPasswordEncoder(); //	Implémentation qui hache le mot de passe.
    }
}
