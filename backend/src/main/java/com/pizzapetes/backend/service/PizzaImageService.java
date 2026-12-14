
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.entity.Pizza;
import com.pizzapetes.backend.repository.PizzaRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class PizzaImageService {

    private final PizzaRepository pizzaRepository;
    private final Path uploadDirectory;

    public PizzaImageService(
            PizzaRepository pizzaRepository,
            @Value("${app.upload.dir}") String uploadDirectory) {

        this.pizzaRepository = pizzaRepository;
        this.uploadDirectory = Paths.get(uploadDirectory)
                .toAbsolutePath().normalize();

        try {
            Files.createDirectories(this.uploadDirectory);
        } catch (IOException e) {
            throw new RuntimeException("Impossible de créer le dossier des images", e);
        }
    }

    @Transactional
    public String uploadImage(Long pizzaId, MultipartFile file) {

        Pizza pizza = pizzaRepository.findById(pizzaId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Pizza introuvable"));

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Veuillez sélectionner une image");
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !(contentType.equals("image/jpeg") ||
                        contentType.equals("image/png") ||
                        contentType.equals("image/webp"))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Formats autorisés : JPG, PNG et WEBP");
        }

        String extension = StringUtils.getFilenameExtension(file.getOriginalFilename());

        if (extension == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Extension de fichier invalide");
        }

        String filename = UUID.randomUUID() + "." + extension.toLowerCase();
        Path destination = uploadDirectory.resolve(filename).normalize();

        try {
            if (pizza.getImageUrl() != null) {
                deleteStoredImage(pizza.getImageUrl());
            }

            Files.copy(file.getInputStream(), destination);

            pizza.setImageUrl("/uploads/pizzas/" + filename);
            pizzaRepository.save(pizza);

            return pizza.getImageUrl();

        } catch (IOException e) {
            throw new RuntimeException("Erreur lors de l'enregistrement de l'image", e);
        }
    }

    @Transactional
    public void deleteImage(Long pizzaId) {

        Pizza pizza = pizzaRepository.findById(pizzaId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Pizza introuvable"));

        if (pizza.getImageUrl() != null) {
            deleteStoredImage(pizza.getImageUrl());
            pizza.setImageUrl(null);
            pizzaRepository.save(pizza);
        }
    }

    private void deleteStoredImage(String imageUrl) {

        String filename = imageUrl.substring(imageUrl.lastIndexOf("/") + 1);
        Path imagePath = uploadDirectory.resolve(filename).normalize();

        if (!imagePath.startsWith(uploadDirectory)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Chemin d'image invalide");
        }

        try {
            Files.deleteIfExists(imagePath);
        } catch (IOException e) {
            throw new RuntimeException("Impossible de supprimer l'ancienne image", e);
        }
    }
}
