package com.example.Property.controller;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.example.Property.model.Property;
import com.example.Property.model.User;
import com.example.Property.service.PropertyService;

@RestController
@RequestMapping("/property")
public class PropertyController {

    @Autowired
    private PropertyService Ps;

    private final String UPLOAD_DIR = "uploads/"; // folder to save images

    // ----------------- CREATE PROPERTY -----------------
    @PostMapping("/post")
    public ResponseEntity<?> saveProperty(
            @RequestParam("userId") Long userId,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("address") String address,
            @RequestParam("price") int price,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        Property property = new Property();
        User user = new User();
        user.setId(userId);
        property.setUser(user);
        property.setTitle(title);
        property.setDescription(description);
        property.setAddress(address);
        property.setPrice(price);

        // Handle image upload
if (image != null && !image.isEmpty()) {
    try {
        Path uploadPath = Paths.get(UPLOAD_DIR).toAbsolutePath().normalize();
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String filename = System.currentTimeMillis() + "_" + image.getOriginalFilename();
        Path filePath = uploadPath.resolve(filename);
        image.transferTo(filePath.toFile());

        property.setImagePath("http://localhost:8080/uploads/" + filename);
    } catch (Exception e) {
        e.printStackTrace();
    }
}


        Property saved = Ps.saveProperty(property);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Property saved successfully!");
        response.put("property", saved);
        return ResponseEntity.ok(response);
    }

    // ----------------- UPDATE PROPERTY -----------------
    @PostMapping("/update/{id}")
    public ResponseEntity<?> updateProperty(
            @PathVariable Long id,
            @RequestParam("userId") Long userId,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("address") String address,
            @RequestParam("price") int price,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        Property existing = Ps.getPropertyById(id);
        if (existing == null) return ResponseEntity.status(404).body("Property not found");

        User user = new User();
        user.setId(userId);
        existing.setUser(user);
        existing.setTitle(title);
        existing.setDescription(description);
        existing.setAddress(address);
        existing.setPrice(price);

        // Handle new image
        if (image != null && !image.isEmpty()) {
            try {
                String filename = System.currentTimeMillis() + "_" + image.getOriginalFilename();
                java.nio.file.Path path = java.nio.file.Paths.get(UPLOAD_DIR + filename);
                image.transferTo(path);
                existing.setImagePath("/uploads/" + filename);
            } catch (Exception e) {
                e.printStackTrace();
            }
        }

        Property updated = Ps.updateProperty(id, existing);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Property updated successfully!");
        response.put("property", updated);
        return ResponseEntity.ok(response);
    }

    // ----------------- DELETE PROPERTY -----------------
    @PostMapping("/delete/{id}")
    public ResponseEntity<?> deleteProperty(@PathVariable Long id) {
        boolean deleted = Ps.deleteProperty(id);
        if (!deleted) {
            return ResponseEntity.status(404).body("Property not found");
        }
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Property deleted successfully!");
        return ResponseEntity.ok(response);
    }

    // ----------------- GET ALL PROPERTIES -----------------
    @GetMapping("/all")
    public ResponseEntity<?> getAllProperties() {
        List<Property> properties = Ps.getAllProperties();
        if (properties.isEmpty()) {
            return ResponseEntity.status(404).body("No properties found");
        }
        return ResponseEntity.ok(properties);
    }

    // ----------------- GET PROPERTY BY ID -----------------
    @GetMapping("/{id}")
    public ResponseEntity<?> getPropertyById(@PathVariable Long id) {
        Property property = Ps.getPropertyById(id);
        if (property == null) {
            return ResponseEntity.status(404).body("Property not found");
        }
        return ResponseEntity.ok(property);
    }

    // ----------------- GET PROPERTIES BY USER -----------------
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getPropertiesByUserId(@PathVariable Long userId) {
        List<Property> properties = Ps.getPropertiesByUserId(userId);
        if (properties.isEmpty()) {
            return ResponseEntity.status(404).body("No properties found for this user");
        }
        return ResponseEntity.ok(properties);
    }
}
