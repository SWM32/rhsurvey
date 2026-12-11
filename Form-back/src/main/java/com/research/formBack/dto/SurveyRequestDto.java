package com.research.formBack.dto;

import java.util.List;

import lombok.Data;

@Data
public class SurveyRequestDto {

    // Section 1: Demographics
    private Boolean residesInColombo;
    private String ageRange;
    private String gender;
    private String primaryOccupation;
    private String userRole;

    // Section 2: Customer Data
    private Location homeLocation; // We use a nested class here instead of JTS Point
    private String primaryPurpose;
    private String frequentTransportMode;
    private List<String> frequentTimeOfDay;
    private String averageTripCost;

    // Section 3: Transit Interaction
    private String distanceToTransit;
    private String transitRelianceAgreement;

    // Section 4: Delivery
    private String deliveryFrequency;
    private List<String> deliveryTimeOfDay;
    private String averageDeliveryFee;

    // Section 5: App Preferences
    private String customerPreferredApp;
    private String customerMostImportantFactor;
    private String averageWaitTime;
    private List<String> customerIssues;

    // Section 6: Driver Data
    private String driverPreferredPlatform;
    private List<String> driverAppPreferenceReasons;
    private Location driverOperatingArea;
    private String averageDailyEarnings;
    private List<String> driverIssues;

    // Nested class to map the { "lat": 6.9, "lng": 79.8 } JSON object
    @Data
    public static class Location {
        private Double lat;
        private Double lng;
    }
}
