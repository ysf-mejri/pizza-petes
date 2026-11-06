package com.pizzapetes.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        String passwordHash = encoder.encode("123456");

        System.out.println("HASH ADMIN = " + passwordHash);

        SpringApplication.run(BackendApplication.class, args);
    }
}