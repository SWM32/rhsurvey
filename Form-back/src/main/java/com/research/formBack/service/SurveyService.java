package com.research.formBack.service;

import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.stereotype.Service;

import com.research.formBack.dto.SurveyRequestDto;
import com.research.formBack.model.SurveyResponse;
import com.research.formBack.repo.SurveyRepo;

@Service
public class SurveyService {

    private final SurveyRepo surveyRepo;

    // Initialize the factory for SRID 4326 (The standard for GPS/Google Maps)
    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    public SurveyService(SurveyRepo surveyRepo) {
        this.surveyRepo = surveyRepo;
    }

    public SurveyResponse submitSurvey(SurveyRequestDto dto) {
        SurveyResponse entity = new SurveyResponse();

        // 1. Map Standard Fields (Demographics, Dropdowns, etc.)
        entity.setResidesInColombo(dto.getResidesInColombo());
        entity.setAgeRange(dto.getAgeRange());
        entity.setGender(dto.getGender());
        entity.setPrimaryOccupation(dto.getPrimaryOccupation());
        entity.setUserRole(dto.getUserRole());

        entity.setPrimaryPurpose(dto.getPrimaryPurpose());
        entity.setFrequentTransportMode(dto.getFrequentTransportMode());
        entity.setFrequentTimeOfDay(dto.getFrequentTimeOfDay());
        entity.setAverageTripCost(dto.getAverageTripCost());

        entity.setDistanceToTransit(dto.getDistanceToTransit());
        entity.setTransitRelianceAgreement(dto.getTransitRelianceAgreement());

        entity.setDeliveryFrequency(dto.getDeliveryFrequency());
        entity.setDeliveryTimeOfDay(dto.getDeliveryTimeOfDay());
        entity.setAverageDeliveryFee(dto.getAverageDeliveryFee());

        entity.setCustomerPreferredApp(dto.getCustomerPreferredApp());
        entity.setCustomerMostImportantFactor(dto.getCustomerMostImportantFactor());
        entity.setAverageWaitTime(dto.getAverageWaitTime());
        entity.setCustomerIssues(dto.getCustomerIssues());

        entity.setDriverPreferredPlatform(dto.getDriverPreferredPlatform());
        entity.setDriverAppPreferenceReasons(dto.getDriverAppPreferenceReasons());
        entity.setAverageDailyEarnings(dto.getAverageDailyEarnings());
        entity.setDriverIssues(dto.getDriverIssues());

        // 2. Map Spatial Fields (Convert Lat/Lng to JTS Points)
        if (dto.getHomeLocation() != null) {
            entity.setHomeLocation(createPoint(dto.getHomeLocation()));
        }

        if (dto.getDriverOperatingArea() != null) {
            entity.setDriverOperatingArea(createPoint(dto.getDriverOperatingArea()));
        }

        // 3. Save the entity to Azure PostgreSQL
        return surveyRepo.save(entity);
    }

    // Helper method to convert the DTO Location into a PostGIS Point
    private Point createPoint(SurveyRequestDto.Location location) {
        if (location.getLat() == null || location.getLng() == null) {
            return null;
        }
        // JTS Coordinate expects (X, Y) which translates to (Longitude, Latitude).
        Coordinate coordinate = new Coordinate(location.getLng(), location.getLat());
        return geometryFactory.createPoint(coordinate);
    }

}
