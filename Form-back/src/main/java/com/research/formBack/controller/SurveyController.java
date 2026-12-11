package com.research.formBack.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.research.formBack.dto.SurveyRequestDto;
import com.research.formBack.model.SurveyResponse;
import com.research.formBack.service.SurveyService;

import lombok.RequiredArgsConstructor;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/surveys")
@RequiredArgsConstructor
public class SurveyController {

    private final SurveyService surveyService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> submitSurvey(@RequestBody SurveyRequestDto dto) {
        // Pass the DTO to the service layer for processing and coordinate conversion
        SurveyResponse savedSurvey = surveyService.submitSurvey(dto);

        // Return a clean JSON response confirming success
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Survey submitted successfully!");
        response.put("surveyId", savedSurvey.getId());

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

}
