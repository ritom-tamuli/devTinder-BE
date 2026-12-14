const validator = require("validator");


const validateSignUpData = (req) => {

    const { firstName, lastName, emailId, password } = req.body;

    if(!firstName || !lastName) {
        throw new Error("Name fields cannot be empty!")
    } else if(!validator.isEmail(emailId)) {
        throw new Error("Email is not valid")
    } else if(!validator.isStrongPassword(password)) {
        throw new Error("Enter a Strong password")
    }

};

const validateEditProfileData = (req) => {
    const allowedEditFields = [ 
        "firstName",
        "lastName",
        "about",
        "age",
        "gender",
        "skills",
        "photoUrl"
    ];
    const isValidEdit = Object.keys(req.body).every( key => allowedEditFields.includes(key));
    return isValidEdit;
};

const validateNewPassword = (password) => {
    return validator.isStrongPassword(password);
}

module.exports = {
    validateSignUpData,
    validateEditProfileData,
    validateNewPassword
};