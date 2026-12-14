package com.kavira.model;

/**
 * مدل کشاورز — Kavira
 */
public class Farmer {
    private String nationalId;
    private String firstName;
    private String lastName;
    private String farmerType;
    private String phone;
    private String mobile;
    private String province;
    private String city;
    private String postalCode;
    private String address;
    private String cropType;
    private double landArea;
    private String landLocation;
    private String machinery;
    private String facilitiesStatus;

    public Farmer() {}

    public Farmer(String nationalId, String firstName, String lastName,
                  String province, String city, String cropType,
                  double landArea, String facilitiesStatus) {
        this.nationalId = nationalId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.province = province;
        this.city = city;
        this.cropType = cropType;
        this.landArea = landArea;
        this.facilitiesStatus = facilitiesStatus;
    }

    public String getFullName() {
        return (firstName == null ? "" : firstName) + " " +
               (lastName == null ? "" : lastName);
    }

    public String getNationalId() { return nationalId; }
    public void setNationalId(String v) { this.nationalId = v; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String v) { this.firstName = v; }
    public String getLastName() { return lastName; }
    public void setLastName(String v) { this.lastName = v; }
    public String getFarmerType() { return farmerType; }
    public void setFarmerType(String v) { this.farmerType = v; }
    public String getPhone() { return phone; }
    public void setPhone(String v) { this.phone = v; }
    public String getMobile() { return mobile; }
    public void setMobile(String v) { this.mobile = v; }
    public String getProvince() { return province; }
    public void setProvince(String v) { this.province = v; }
    public String getCity() { return city; }
    public void setCity(String v) { this.city = v; }
    public String getPostalCode() { return postalCode; }
    public void setPostalCode(String v) { this.postalCode = v; }
    public String getAddress() { return address; }
    public void setAddress(String v) { this.address = v; }
    public String getCropType() { return cropType; }
    public void setCropType(String v) { this.cropType = v; }
    public double getLandArea() { return landArea; }
    public void setLandArea(double v) { this.landArea = v; }
    public String getLandLocation() { return landLocation; }
    public void setLandLocation(String v) { this.landLocation = v; }
    public String getMachinery() { return machinery; }
    public void setMachinery(String v) { this.machinery = v; }
    public String getFacilitiesStatus() { return facilitiesStatus; }
    public void setFacilitiesStatus(String v) { this.facilitiesStatus = v; }
}
