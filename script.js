document.getElementById("registrationForm").addEventListener("submit", function(event) {
    
    event.preventDefault();

    let matricNo = document.getElementById("matricNo").value;
    let fullName = document.getElementById("fullName").value;
    let email = document.getElementById("email").value;

    if (matricNo === "" || fullName === "" || email === "") {
        document.getElementById("message").innerHTML =
            "Please fill all required fields!";
        document.getElementById("message").style.color = "red";
        return;
    }

    document.getElementById("message").innerHTML =
        "Student Registration Successful!";
    document.getElementById("message").style.color = "green";

    console.log("Matric Number:", matricNo);
    console.log("Full Name:", fullName);
    console.log("Email:", email);
});
const student = {
    matricNo: document.getElementById("matricNo").value,
    fullName: document.getElementById("fullName").value,
    email: document.getElementById("email").value,
    
};

localStorage.setItem("student", JSON.stringify(student));