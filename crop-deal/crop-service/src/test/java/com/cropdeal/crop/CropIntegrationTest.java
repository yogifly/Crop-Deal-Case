package com.cropdeal.crop;

import com.cropdeal.crop.dto.CropRequest;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.math.BigDecimal;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@ActiveProfiles("test")
class CropIntegrationTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();
    }

    @Test
    @org.springframework.security.test.context.support.WithMockUser(username = "farmer", roles = {"FARMER", "ADMIN"})
    void testCropFlowWithGatewayHeaders() throws Exception {
        // 1. Public browse crops -> 200 OK
        mockMvc.perform(get("/api/crops"))
                .andExpect(status().isOk());

        // 2. Publish crop with X-User-Id header injected by Gateway -> 201 Created
        CropRequest req = new CropRequest();
        req.setCropName("Basmati Rice");
        req.setCropType("Grain");
        req.setQuantity(500.0);
        req.setPrice(new BigDecimal("75.00"));
        req.setLocation("Haryana");

        MvcResult result = mockMvc.perform(post("/api/crops")
                        .header("X-User-Id", "101")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.farmerId").value(101))
                .andExpect(jsonPath("$.cropName").value("Basmati Rice"))
                .andExpect(jsonPath("$.status").value("AVAILABLE"))
                .andReturn();

        JsonNode jsonNode = objectMapper.readTree(result.getResponse().getContentAsString());
        long cropId = jsonNode.get("cropId").asLong();

        // 3. Update crop status -> 200 OK
        mockMvc.perform(patch("/api/crops/" + cropId + "/status?status=RESERVED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESERVED"));

        // 4. Public get all crops -> 200 OK
        mockMvc.perform(get("/api/crops/all"))
                .andExpect(status().isOk());
    }
}
