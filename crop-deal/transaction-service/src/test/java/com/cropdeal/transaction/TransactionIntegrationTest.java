package com.cropdeal.transaction;

import com.cropdeal.transaction.client.CropServiceClient;
import com.cropdeal.transaction.client.ReportingServiceClient;
import com.cropdeal.transaction.client.UserServiceClient;
import com.cropdeal.transaction.dto.InitiateTransactionRequest;
import com.cropdeal.transaction.entity.PaymentMethod;
import com.cropdeal.transaction.entity.TransactionStatus;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@ActiveProfiles("test")
class TransactionIntegrationTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private CropServiceClient cropServiceClient;

    @MockitoBean
    private ReportingServiceClient reportingServiceClient;

    @MockitoBean
    private UserServiceClient userServiceClient;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();
        when(userServiceClient.hasBankDetails(anyLong())).thenReturn(true);

        Map<String, Object> mockCrop = new HashMap<>();
        mockCrop.put("cropId", 5L);
        mockCrop.put("farmerId", 101L);
        mockCrop.put("price", new BigDecimal("2500.00"));
        mockCrop.put("status", "AVAILABLE");
        when(cropServiceClient.getCropDetails(anyLong())).thenReturn(mockCrop);
        when(cropServiceClient.updateCropStatus(anyLong(), org.mockito.ArgumentMatchers.anyString())).thenReturn(true);
    }

    @Test
    @org.springframework.security.test.context.support.WithMockUser(username = "testuser", roles = {"DEALER", "FARMER", "ADMIN"})
    void testTransactionFlowWithGatewayHeaders() throws Exception {
        // 1. Initiate transaction with X-User-Id header injected by Gateway -> 201 Created (dealerId auto-populated from header 202)
        InitiateTransactionRequest autoReq = new InitiateTransactionRequest();
        autoReq.setCropId(5L);
        autoReq.setPaymentMethod(PaymentMethod.NET_BANKING);

        MvcResult result = mockMvc.perform(post("/api/transactions")
                        .header("X-User-Id", "202")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(autoReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INITIATED"))
                .andExpect(jsonPath("$.dealerId").value(202))
                .andExpect(jsonPath("$.farmerId").value(101))
                .andExpect(jsonPath("$.amount").value(2500.00))
                .andExpect(jsonPath("$.paymentLinkUrl").isNotEmpty())
                .andReturn();

        JsonNode jsonNode = objectMapper.readTree(result.getResponse().getContentAsString());
        long txnId = jsonNode.get("transactionId").asLong();

        // 2. Razorpay Hosted Link GET redirect callback -> 200 OK (Public callback)
        mockMvc.perform(get("/api/transactions/" + txnId + "/callback")
                        .param("razorpay_payment_id", "pay_test123")
                        .param("razorpay_payment_link_status", "paid"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUCCESS"));

        // 3. Get transaction by id -> 200 OK
        mockMvc.perform(get("/api/transactions/" + txnId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transactionId").value(txnId))
                .andExpect(jsonPath("$.status").value("SUCCESS"));

        // 5. Get dealer transactions with X-User-Id header -> 200 OK
        mockMvc.perform(get("/api/transactions/dealer")
                        .header("X-User-Id", "202"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].dealerId").value(202));

        // 6. Get farmer transactions with X-User-Id header -> 200 OK
        mockMvc.perform(get("/api/transactions/farmer")
                        .header("X-User-Id", "101"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].farmerId").value(101));
    }
}
