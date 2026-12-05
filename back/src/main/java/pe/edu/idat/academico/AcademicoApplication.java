package pe.edu.idat.academico;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class AcademicoApplication {

    public static void main(String[] args) {
        SpringApplication.run(AcademicoApplication.class, args);
    }
}
