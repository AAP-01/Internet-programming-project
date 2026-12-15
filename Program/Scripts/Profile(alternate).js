function getCookie(cookieName)
{
    var cookies = document.cookie.split("; ");
    for (let i = 0; i < cookies.length; i++)
    {
        var nameValue = cookies[i].split("=");
        if (nameValue[0] == cookieName) return nameValue[1];
    }
    return "";
}

function checkLogInToken()
{
    var token = getCookie("token");
    userId = getCookie("user_id");
    if (token == "" || userId == "")    // Verify that the user is logged in by checking if the token and user_id cookies are present
    {
        window.location.href = "Login.html";
        return;
    }

    loadAccounts();
}

function toAccountDetails(userId, accountId)
{
    const parameters = new URLSearchParams({
        user_id: userId,
        account_id: accountId
    });

    window.location.href = "AccountDetails.html?" + parameters.toString();
}

function loadAccounts()
{
    /*
    <div class = "account" onclick="toAccountDetails()">
        <h3 class = "account-type">Chequing</h3>
        <p class = "account-id">1234-5678</p>
        <p class = "account-balance">$1,234.56</p>
    </div>
    */

    const xhr = new XMLHttpRequest();

    xhr.open("GET", "../JSON/profile_4444.json");
    xhr.responseType = "json";

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300)  // Success
        {
            // Success, access the parsed JSON via xhr.response
            console.log("Data received:", xhr.response);

            const accounts = xhr.response.bank_accounts;    // JSON
            let accountsList = document.querySelector(".accounts-list");    // Content tag in the HTML
            accountsList.innerHTML = "";

            const welcomeMessage = xhr.response.username;
            document.querySelector(".welcome-message").textContent = "Welcome, " + welcomeMessage + "!";

            accounts.forEach(account => {
                // Set up the account in HTML
                let accountDiv = document.createElement("div");
                accountDiv.className = "account";
                accountDiv.onclick = function () {
                    toAccountDetails(xhr.response.user_id, account.bank_account_id);
                };
                accountsList.appendChild(accountDiv);

                let accountType = document.createElement("h3");
                accountType.className = "account-type";
                accountType.textContent = account.account_type;
                accountDiv.appendChild(accountType);

                let accountId = document.createElement("p");
                accountId.className = "account-id";
                accountId.textContent = account.bank_account_id;
                accountDiv.appendChild(accountId);

                let accountBalance = document.createElement("p");
                accountBalance.className = "account-balance";
                accountBalance.textContent = "Loading...";
                accountDiv.appendChild(accountBalance);

                // Getting the account balance from the corresponding transactions JSON file
                const transactionRequest = new XMLHttpRequest();
                transactionRequest.responseType = "json";
                transactionRequest.open("GET", "../JSON/transactions_" + account.bank_account_id + ".json");

                transactionRequest.onload = function () {
                    if (transactionRequest.status >= 200 && transactionRequest.status < 300)
                    {
                        const transactionData = transactionRequest.response;

                        if (transactionData.bank_account_id == account.bank_account_id) // Matches with the right bank account id
                        {
                            const transactions = transactionData.transactions;
                            const balance = transactions.length > 0 ? transactions[transactions.length - 1].account_balance : transactionData.opening_balance;

                            accountBalance.textContent =
                                transactionData.currency + " $" + Number(balance).toFixed(2);
                        }
                        else
                        {
                            accountBalance.textContent = "Balance unavailable";
                        }
                    }
                    else
                    {
                        accountBalance.textContent = "Balance unavailable";
                        console.error(
                            "HTTP Error:",
                            transactionRequest.status,
                            transactionRequest.statusText
                        );
                    }
                };

                transactionRequest.onerror = function () {
                    accountBalance.textContent = "Balance unavailable";
                    console.error("Network request failed for account " + account.bank_account_id);
                };

                transactionRequest.send();
            });
        }
        else    // Fail
        {
            // Server responded with an error status (e.g., 404 Not Found)
            console.error("HTTP Error:", xhr.status, xhr.statusText);
        }
    };

    xhr.onerror = function () {
        console.error("Network request failed");
    };

    xhr.send();
}

function toLogin()
{
    window.location.href = "Login.html";
}

function toProfile()
{
    window.location.href = "Profile.html";
}

function toTransfer()
{
    window.location.href = "Transfer.html";
}