package com.cropdeal.crop.service;

import com.cropdeal.crop.dto.CropRequest;
import com.cropdeal.crop.dto.CropResponse;
import com.cropdeal.crop.entity.Crop;
import com.cropdeal.crop.entity.CropStatus;
import com.cropdeal.crop.exception.CropNotFoundException;
import com.cropdeal.crop.repository.CropRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CropServiceTest {

    @Mock
    private CropRepository cropRepository;

    @InjectMocks
    private CropService cropService;

    private Crop sampleCrop;

    @BeforeEach
    void setUp() {
        sampleCrop = new Crop();
        sampleCrop.setCropId(1L);
        sampleCrop.setFarmerId(10L);
        sampleCrop.setCropName("Wheat");
        sampleCrop.setCropType("Grain");
        sampleCrop.setQuantity(100.0);
        sampleCrop.setPrice(new BigDecimal("25.50"));
        sampleCrop.setLocation("Punjab");
        sampleCrop.setStatus(CropStatus.AVAILABLE);
    }

    @Test
    void testPublishCrop_Success() {
        CropRequest req = new CropRequest();
        req.setCropName("Wheat");
        req.setCropType("Grain");
        req.setQuantity(100.0);
        req.setPrice(new BigDecimal("25.50"));
        req.setLocation("Punjab");

        when(cropRepository.save(any(Crop.class))).thenReturn(sampleCrop);

        CropResponse response = cropService.publishCrop(req, 10L);

        assertNotNull(response);
        assertEquals("Wheat", response.getCropName());
        assertEquals(new BigDecimal("25.50"), response.getPrice());
        assertEquals(CropStatus.AVAILABLE, response.getStatus());
        verify(cropRepository, times(1)).save(any(Crop.class));
    }

    @Test
    void testGetCropById_NotFound_ThrowsException() {
        when(cropRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(CropNotFoundException.class, () -> cropService.getCropById(99L));
    }

    @Test
    void testSearchCrops_ReturnsResults() {
        when(cropRepository.searchCrops("Grain", "Punjab", CropStatus.AVAILABLE))
                .thenReturn(Collections.singletonList(sampleCrop));

        List<CropResponse> results = cropService.searchCrops("Grain", "Punjab", CropStatus.AVAILABLE);

        assertEquals(1, results.size());
        assertEquals("Wheat", results.get(0).getCropName());
    }

    @Test
    void testGetAllCrops_Success() {
        when(cropRepository.findAll()).thenReturn(Collections.singletonList(sampleCrop));

        List<CropResponse> results = cropService.getAllCrops();

        assertNotNull(results);
        assertEquals(1, results.size());
        assertEquals("Wheat", results.get(0).getCropName());
        verify(cropRepository, times(1)).findAll();
    }

    @Test
    void testUpdateCropStatus_Success() {
        when(cropRepository.findById(1L)).thenReturn(Optional.of(sampleCrop));
        when(cropRepository.save(any(Crop.class))).thenAnswer(i -> i.getArgument(0));

        CropResponse response = cropService.updateCropStatus(1L, CropStatus.SOLD);

        assertEquals(CropStatus.SOLD, response.getStatus());
    }

    @Test
    void testUpdateCropStatus_SoldCannotReopen_ThrowsException() {
        sampleCrop.setStatus(CropStatus.SOLD);
        when(cropRepository.findById(1L)).thenReturn(Optional.of(sampleCrop));

        assertThrows(IllegalStateException.class, () -> cropService.updateCropStatus(1L, CropStatus.AVAILABLE));
        verify(cropRepository, never()).save(any(Crop.class));
    }

    @Test
    void testUpdateCrop_SoldCannotEdit_ThrowsException() {
        sampleCrop.setStatus(CropStatus.SOLD);
        when(cropRepository.findById(1L)).thenReturn(Optional.of(sampleCrop));

        CropRequest req = new CropRequest();
        req.setCropName("Wheat");
        req.setCropType("Grain");
        req.setQuantity(100.0);
        req.setPrice(new BigDecimal("30.00"));
        req.setLocation("Punjab");

        assertThrows(IllegalStateException.class, () -> cropService.updateCrop(1L, req));
        verify(cropRepository, never()).save(any(Crop.class));
    }

    @Test
    void testDeleteCrop_SoldCannotDelete_ThrowsException() {
        sampleCrop.setStatus(CropStatus.SOLD);
        when(cropRepository.findById(1L)).thenReturn(Optional.of(sampleCrop));

        assertThrows(IllegalStateException.class, () -> cropService.deleteCrop(1L));
        verify(cropRepository, never()).delete(any(Crop.class));
    }
}
