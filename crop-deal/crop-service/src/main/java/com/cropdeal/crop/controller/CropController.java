package com.cropdeal.crop.controller;

import com.cropdeal.crop.dto.CropRequest;
import com.cropdeal.crop.dto.CropResponse;
import com.cropdeal.crop.entity.CropStatus;
import com.cropdeal.crop.service.CropService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/crops")
@Tag(name = "Crop Management")
public class CropController {

    private final CropService cropService;

    public CropController(CropService cropService) {
        this.cropService = cropService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    @Operation(summary = "Publish crop details (Farmer)")
    public CropResponse publishCrop(
            @Valid @RequestBody CropRequest request,
            @Parameter(hidden = true) @RequestHeader(value = "X-User-Id") Long userId) {

        return cropService.publishCrop(request, userId);
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('FARMER', 'DEALER', 'ADMIN')")
    @Operation(summary = "Get all crops (Authenticated)")
    public List<CropResponse> getAllCrops() {
        return cropService.getAllCrops();
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('FARMER', 'DEALER', 'ADMIN')")
    @Operation(summary = "View available crops by type, name, location, and status (Authenticated)")
    public List<CropResponse> getCrops(
            @RequestParam(value = "cropType", required = false) String cropType,
            @RequestParam(value = "cropName", required = false) String cropName,
            @RequestParam(value = "location", required = false) String location,
            @RequestParam(value = "status", required = false) CropStatus status) {
        String searchTerm = (cropType != null && !cropType.isBlank()) ? cropType : cropName;
        if ((searchTerm == null || searchTerm.isBlank()) && (location == null || location.isBlank()) && status == null) {
            return cropService.getAllCrops();
        }
        return cropService.searchCrops(searchTerm, location, status);
    }

    @GetMapping("/{cropId}")
    @PreAuthorize("hasAnyRole('FARMER', 'DEALER', 'ADMIN')")
    @Operation(summary = "Get crop details by crop ID (Authenticated)")
    public CropResponse getCropById(@PathVariable("cropId") Long cropId) {
        return cropService.getCropById(cropId);
    }

    @PutMapping("/{cropId}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    @Operation(summary = "Update crop listing (Farmer/Admin only)")
    public CropResponse updateCrop(
            @PathVariable("cropId") Long cropId,
            @Valid @RequestBody CropRequest request) {
        return cropService.updateCrop(cropId, request);
    }

    @RequestMapping(value = "/{cropId}/status", method = {RequestMethod.PATCH, RequestMethod.PUT})
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    @Operation(summary = "Update crop status (AVAILABLE, RESERVED, SOLD)")
    public CropResponse updateCropStatus(
            @PathVariable("cropId") Long cropId,
            @RequestParam("status") CropStatus status) {
        return cropService.updateCropStatus(cropId, status);
    }

    @GetMapping("/farmer/{farmerId}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    @Operation(summary = "Get all crops published by a specific farmer (Farmer/Admin)")
    public List<CropResponse> getCropsByFarmer(@PathVariable("farmerId") Long farmerId) {
        return cropService.getCropsByFarmer(farmerId);
    }

    @DeleteMapping("/{cropId}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    @Operation(summary = "Delete crop listing (Farmer/Admin only)")
    public void deleteCrop(@PathVariable("cropId") Long cropId) {
        cropService.deleteCrop(cropId);
    }
}
