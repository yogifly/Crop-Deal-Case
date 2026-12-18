package com.cropdeal.user.dto;

import com.cropdeal.user.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserProfileDto {

    private Long userId;
    private String name;
    private String email;
    private Role role;
    private boolean active;
    private String bankAccountNo;
    private String bankName;

}
