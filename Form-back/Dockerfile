# Stage 1: Build the application
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app

# Copy the Maven wrapper files
COPY mvnw .
COPY .mvn .mvn

# Put execution permission on the maven wrapper
RUN chmod +x ./mvnw

# Copy the pom.xml file
COPY pom.xml .

# Download dependencies (this step will be cached if pom.xml doesn't change)
RUN ./mvnw dependency:go-offline -B

# Copy the project source code
COPY src src

# Package the application (skip tests to speed up the process)
RUN ./mvnw package -DskipTests

# Stage 2: Create the runtime image
FROM eclipse-temurin:25-jre AS runtime
WORKDIR /app

# Copy the built jar from the build stage
COPY --from=build /app/target/formBack-0.0.1-SNAPSHOT.jar app.jar

# Expose the default Spring Boot port
EXPOSE 8080

# Run the jar file
ENTRYPOINT ["java", "-jar", "app.jar"]
