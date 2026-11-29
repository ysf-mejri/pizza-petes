
package com.pizzapetes.backend.config;

import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.service.JwtService;
import com.pizzapetes.backend.service.UtilisateurService;

import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UtilisateurService utilisateurService;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UtilisateurService utilisateurService) {

        this.jwtService = jwtService;
        this.utilisateurService = utilisateurService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        // Pas de token : laisser Spring Security traiter la requête
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7).trim();

        if (token.isEmpty()) {
            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Token JWT manquant."
            );
            return;
        }

        try {
            // Extraire l'email depuis le token
            String email = jwtService.extractEmail(token);

            if (email == null || email.isBlank()) {
                response.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Token JWT invalide."
                );
                return;
            }

            // Ne pas remplacer une authentification existante
            if (SecurityContextHolder.getContext().getAuthentication() == null) {

                // Chercher l'utilisateur dans PostgreSQL
                Utilisateur utilisateur =
                        utilisateurService.recupererProfil(email);

                // Vérifier le statut du compte
                if (!utilisateur.isActif()) {
                    response.sendError(
                            HttpServletResponse.SC_UNAUTHORIZED,
                            "Compte désactivé."
                    );
                    return;
                }

                // Récupérer le rôle CLIENT ou ADMIN
                String role = utilisateur.getRole().name();

                System.out.println("EMAIL CONNECTE : " + email);
                System.out.println("ROLE RECUPERE : " + role);
                
                SimpleGrantedAuthority authority =
                        new SimpleGrantedAuthority("ROLE_" + role);

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                utilisateur.getEmail(),
                                null,
                                List.of(authority)
                        );

                authentication.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                SecurityContextHolder.getContext()
                        .setAuthentication(authentication);
            }

        } catch (JwtException | IllegalArgumentException e) {
            // Token expiré, invalide ou utilisateur introuvable
            SecurityContextHolder.clearContext();

            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Token JWT invalide ou expiré."
            );
            return;
        }

        filterChain.doFilter(request, response);
    }
}
