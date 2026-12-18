package com.cropdeal.crop.repository;

import com.cropdeal.crop.entity.Crop;
import com.cropdeal.crop.entity.CropStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CropRepository extends JpaRepository<Crop, Long> {

    List<Crop> findByFarmerId(Long farmerId);

    List<Crop> findByStatus(CropStatus status);

    @Query("SELECT c FROM Crop c WHERE " +
           "(:cropType IS NULL OR :cropType = '' OR " +
           " LOWER(c.cropName) LIKE LOWER(CONCAT('%', :cropType, '%')) OR " +
           " LOWER(c.cropType) LIKE LOWER(CONCAT('%', :cropType, '%'))) AND " +
           "(:location IS NULL OR :location = '' OR " +
           " LOWER(c.location) LIKE LOWER(CONCAT('%', :location, '%'))) AND " +
           "(:status IS NULL OR c.status = :status)")
    List<Crop> searchCrops(@Param("cropType") String cropType,
                           @Param("location") String location,
                           @Param("status") CropStatus status);
}
