package com.pizzapetes.backend.config;

import jakarta.servlet.DispatcherType;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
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

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    // Empêcher le double enregistrement du filtre JWT
    @Bean
    public FilterRegistrationBean<JwtAuthenticationFilter>
            disableJwtFilterRegistration() {

        FilterRegistrationBean<JwtAuthenticationFilter> registration =
                new FilterRegistrationBean<>(jwtAuthenticationFilter);

        registration.setEnabled(false);

        return registration;
    }

    // Configuration CORS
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

    // Configuration de la sécurité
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

                        // Autoriser le traitement des erreurs Spring
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()

                        // Routes d'authentification
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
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

                        // Catalogue
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/admin/pizzas"
                        ).hasAnyRole("CLIENT", "ADMIN")

                        // Administration des pizzas
                        .requestMatchers("/api/admin/**")
                        .hasAuthority("ROLE_ADMIN")

                        // Gestion des utilisateurs
                        .requestMatchers("/api/utilisateurs/**")
                        .hasRole("ADMIN")

                        // Consultation des options
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/tailles/**",
                                "/api/pates/**",
                                "/api/garnitures/**"
                        ).hasAnyRole("CLIENT", "ADMIN")

                        // Gestion des options
                        .requestMatchers(
                                "/api/tailles/**",
                                "/api/pates/**",
                                "/api/garnitures/**"
                        ).hasRole("ADMIN")

                        // Historique des commandes
                        .requestMatchers("/api/client/**")
                        .hasRole("CLIENT")

                        // Création et gestion des commandes
                        .requestMatchers(
                                "/api/commandes",
                                "/api/commandes/**"
                        ).hasRole("CLIENT")

                        // Gestion des favoris
                        .requestMatchers("/api/favoris/**")
                        .hasRole("CLIENT")

                        // Gestion du panier
                        .requestMatchers(
                                "/api/panier",
                                "/api/panier/**"
                        ).hasRole("CLIENT")

                        // Autres routes
                        .anyRequest().authenticated()
                )

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}