package com.research.formBack.model;

import java.util.List;

import org.locationtech.jts.geom.Point;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "survey_response")
@Data
@NoArgsConstructor
public class SurveyResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Section 1: Screening, Demographics & User Role
    private Boolean residesInColombo;
    private String ageRange;
    private String gender;
    private String primaryOccupation;
    private String userRole;

    // Section 2: Customer - Spatial Data & Trip Characteristics
    @Column(columnDefinition = "geometry(Point, 4326)")
    private Point homeLocation;

    private String primaryPurpose;
    private String frequentTransportMode;

    @ElementCollection
    @CollectionTable(name = "customer_frequent_times", joinColumns = @JoinColumn(name = "survey_id"))
    @Column(name = "time_of_day")
    private List<String> frequentTimeOfDay;

    private String averageTripCost;

    // Section 3: Customer - Public Transit Interaction
    private String distanceToTransit;
    private String transitRelianceAgreement;// Likert scale response

    // Section 4: Customer - Delivery Intelligence
    private String deliveryFrequency;

    @ElementCollection
    @CollectionTable(name = "customer_delivery_times", joinColumns = @JoinColumn(name = "survey_id"))
    @Column(name = "time_of_day")
    private List<String> deliveryTimeOfDay;

    private String averageDeliveryFee;

    // Section 5: Customer - App Preferences & Issues
    private String customerPreferredApp;
    private String customerMostImportantFactor;
    private String averageWaitTime;

    @ElementCollection
    @CollectionTable(name = "customer_primary_issues", joinColumns = @JoinColumn(name = "survey_id"))
    @Column(name = "issue")
    private List<String> customerIssues;

    // Section 6: Driver - Operations & Challenges
    private String driverPreferredPlatform;

    @ElementCollection
    @CollectionTable(name = "driver_app_prefer_reasons", joinColumns = @JoinColumn(name = "survey_id"))
    @Column(name = "reason")
    private List<String> driverAppPreferenceReasons;

    @Column(columnDefinition = "geometry(Point,4326)")
    private Point driverOperatingArea;

    private String averageDailyEarnings;

    @ElementCollection
    @CollectionTable(name = "driver_primary_issues", joinColumns = @JoinColumn(name = "survey_id"))
    @Column(name = "issue")
    private List<String> driverIssues;

}
