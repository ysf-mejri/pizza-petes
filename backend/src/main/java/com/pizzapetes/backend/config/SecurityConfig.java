
package com.pizzapetes.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.util.List;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of(
                        "http://localhost:5173",
                        "http://localhost:5174",
                        "http://localhost:5175"
                )
        );

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(List.of("*"));

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .cors(cors ->
                        cors.configurationSource(corsConfigurationSource())
                )
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )
                .authorizeHttpRequests(auth -> auth

                        // Requêtes OPTIONS
                        .requestMatchers(
                                HttpMethod.OPTIONS, "/**"
                        ).permitAll()

                        // Authentification
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/auth/register"
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/auth/login"
                        ).permitAll()

                        // Images des pizzas
                        .requestMatchers(
                                HttpMethod.GET,
                                "/uploads/pizzas/**"
                        ).permitAll()

                        // Profil client
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/auth/profil"
                        ).hasRole("CLIENT")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/auth/profil"
                        ).hasRole("CLIENT")

                        // Catalogue client
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/pizzas"
                        ).hasRole("CLIENT")

                        // Favoris client
                        .requestMatchers(
                                "/api/favoris/**"
                        ).hasRole("CLIENT")

                        // Consultation des options par CLIENT et ADMIN
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/tailles",
                                "/api/tailles/**",
                                "/api/pates",
                                "/api/pates/**",
                                "/api/garnitures",
                                "/api/garnitures/**"
                        ).hasAnyRole("CLIENT", "ADMIN")

                        // Administration
                        .requestMatchers(
                                "/api/admin/**"
                        ).hasAuthority("ROLE_ADMIN")

                        .requestMatchers(
                                "/api/utilisateurs/**"
                        ).hasRole("ADMIN")

                        // Gestion des options : ADMIN uniquement
                        .requestMatchers(
                                "/api/tailles/**",
                                "/api/pates/**",
                                "/api/garnitures/**"
                        ).hasRole("ADMIN")

                        // Toutes les autres routes nécessitent une authentification
                        .anyRequest().authenticated()
                )
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}
