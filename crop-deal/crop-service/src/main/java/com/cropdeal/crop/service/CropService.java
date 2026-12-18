package com.cropdeal.crop.service;

import com.cropdeal.crop.dto.CropRequest;
import com.cropdeal.crop.dto.CropResponse;
import com.cropdeal.crop.entity.Crop;
import com.cropdeal.crop.entity.CropStatus;
import com.cropdeal.crop.exception.CropNotFoundException;
import com.cropdeal.crop.repository.CropRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class CropService {

    private final CropRepository cropRepository;

    public CropService(CropRepository cropRepository) {
        this.cropRepository = cropRepository;
    }

    @Transactional
    public CropResponse publishCrop(CropRequest request, Long farmerId) {
        if (farmerId == null) {
            throw new IllegalArgumentException("Farmer ID is required from authenticated session");
        }
        Crop crop = new Crop();
        crop.setFarmerId(farmerId);
        crop.setCropName(request.getCropName());
        crop.setCropType(request.getCropType());
        crop.setQuantity(request.getQuantity());
        crop.setPrice(request.getPrice());
        crop.setLocation(request.getLocation());
        crop.setStatus(request.getStatus() != null ? request.getStatus() : CropStatus.AVAILABLE);

        Crop saved = cropRepository.save(crop);
        log.info("Farmer {} published crop: id={}, name='{}', price={}, status={}",
                farmerId, saved.getCropId(), saved.getCropName(), saved.getPrice(), saved.getStatus());
        return mapToResponse(saved);
    }

    private Crop getCrop(Long cropId) {
        return cropRepository.findById(cropId)
                .orElseThrow(() ->
                        new CropNotFoundException("Crop Not Found with id: " + cropId));
    }

    public CropResponse getCropById(Long cropId) {
        Crop crop = getCrop(cropId);
        return mapToResponse(crop);
    }

    public List<CropResponse> getAllCrops() {
        return cropRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<CropResponse> searchCrops(String cropType, String location, CropStatus status) {
        return cropRepository.searchCrops(cropType, location, status).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<CropResponse> getCropsByFarmer(Long farmerId) {
        return cropRepository.findByFarmerId(farmerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public CropResponse updateCrop(Long cropId, CropRequest request) {
        Crop crop = getCrop(cropId);
        if (crop.getStatus() == CropStatus.SOLD) {
            throw new IllegalStateException("Sold crop listings cannot be modified. Please publish a new listing to restock.");
        }
        crop.setCropName(request.getCropName());
        crop.setCropType(request.getCropType());
        crop.setQuantity(request.getQuantity());
        crop.setPrice(request.getPrice());
        crop.setLocation(request.getLocation());
        if (request.getStatus() != null) {
            crop.setStatus(request.getStatus());
        }

        Crop updated = cropRepository.save(crop);
        log.info("Updated crop details for cropId={}: name='{}', price={}", cropId, updated.getCropName(), updated.getPrice());
        return mapToResponse(updated);
    }

    @Transactional
    public CropResponse updateCropStatus(Long cropId, CropStatus status) {
        Crop crop = getCrop(cropId);
        CropStatus previousStatus = crop.getStatus();
        if (previousStatus == CropStatus.SOLD) {
            if (status == CropStatus.SOLD) {
                return mapToResponse(crop);
            }
            throw new IllegalStateException("Sold crop listings cannot be reopened. Please publish a new listing to restock.");
        }
        crop.setStatus(status);
        Crop updated = cropRepository.save(crop);
        log.info("Updated crop {} status: {} -> {}", cropId, previousStatus, status);
        return mapToResponse(updated);
    }

    @Transactional
    public void deleteCrop(Long cropId) {
        Crop crop = getCrop(cropId);
        if (crop.getStatus() == CropStatus.SOLD) {
            throw new IllegalStateException("Sold crop listings cannot be deleted because they are linked to completed transactions.");
        }
        cropRepository.delete(crop);
        log.info("Deleted crop listing with cropId={}", cropId);
    }

    private CropResponse mapToResponse(Crop crop) {
        return new CropResponse(
                crop.getCropId(),
                crop.getFarmerId(),
                crop.getCropName(),
                crop.getCropType(),
                crop.getQuantity(),
                crop.getPrice(),
                crop.getLocation(),
                crop.getStatus()
        );
    }
}
