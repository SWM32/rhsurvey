package com.research.formBack.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.research.formBack.model.SurveyResponse;

@Repository
public interface SurveyRepo extends JpaRepository<SurveyResponse, Long> {

}
