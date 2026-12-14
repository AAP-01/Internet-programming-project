async function validateLogin()
{
    let userId = document.querySelector("input[name = 'user_id']").value;
    let username = document.querySelector("input[name = 'username']").value;
    let password = document.querySelector("input[name = 'password']").value;

    let errorElement = document.querySelector('.error');

    try
    {
        const response = await fetch(`../JSON/profile_${userId}.json`);

        if (!response.ok)
        {
            throw new Error("Profile not found");
        }

        const profile = await response.json();

        if (profile.user_id == userId &&
            profile.username === username &&
            profile.password === password)
        {
            // Successful login
            // Token and cookie
            const token = crypto.randomUUID();
            document.cookie = `token=${token}; path=/; SameSite=Strict`;
            document.cookie = `user_id=${userId}; path=/; SameSite=Strict`;

            console.log("Sign in successful");
            errorElement.style.visibility = "hidden";
            window.location.href = "Profile.html";
        }
        else    // Wrong login credentials
        {
            console.log("Sign in failed");
            errorElement.style.visibility = "visible";
            errorElement.innerHTML = "Invalid username or password.";
        }
    }
    catch (error)   // Empty fields or profile not found (always throws if the User ID field is wrongly filled)
    {
        console.log('Failed to load JSON:', error);

        errorElement.style.visibility = "visible";

        if (error.message === "Profile not found")
        {
            errorElement.innerHTML = "Invalid username or password.";
        }
        else
        {
            errorElement.innerHTML = "Please make sure all fields are filled.";
        }
    }
}