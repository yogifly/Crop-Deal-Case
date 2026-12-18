package com.cropdeal.reporting;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@ActiveProfiles("test")
class ReportingIntegrationTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();
    }

    @Test
    @org.springframework.security.test.context.support.WithMockUser(username = "admin", roles = {"ADMIN", "DEALER", "FARMER"})
    void testReportingEndpoints() throws Exception {
        // 1. Admin report -> 200 OK
        mockMvc.perform(get("/api/admin/reports"))
                .andExpect(status().isOk());

        // 2. Dealer invoices by path and by header -> 200 OK
        mockMvc.perform(get("/api/invoices/dealer/202"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/invoices/dealer")
                        .header("X-User-Id", "202"))
                .andExpect(status().isOk());

        // 3. Farmer receipts by path and by header -> 200 OK
        mockMvc.perform(get("/api/receipts/farmer/101"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/receipts/farmer")
                        .header("X-User-Id", "101"))
                .andExpect(status().isOk());

        // 4. Admin CSV export -> 200 OK with download headers
        mockMvc.perform(get("/api/admin/reports/export"))
                .andExpect(status().isOk())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header().exists("Content-Disposition"));
    }
}
