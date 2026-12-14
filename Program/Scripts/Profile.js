<<<<<<< HEAD
function checkLogInToken()
{
    console.log("Checking login token...");

    if (true)   // To replace with actual login token check
    {
        loadAccounts();
    }
}

function toAccountDetails(userId, accountId)
{
    const parameters = new URLSearchParams({
        user_id: userId,
        account_id: accountId
    });

    window.location.href = "AccountDetails.html?" + parameters.toString();
=======
var userId = "";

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

function checkLoginToken()
{
    var token = getCookie("token");
    userId = getCookie("user_id");
    if (token == "" || userId == "")
    {
        window.location.href = "Login.html";
        return;
    }
    loadAccounts();
>>>>>>> 22223c07412ef5f6032290c5b51bc9e3752bea5c
}

function loadAccounts()
{
    var request = new XMLHttpRequest();
    request.onreadystatechange = function()
    {
        if (request.readyState == 4)
        {
            if (request.status == 200)
            {
                var profile = JSON.parse(request.responseText);
                if (profile.user_id != userId)
                {
                    document.getElementById("accountsList").innerHTML = "User not found.";
                    return;
                }
                document.getElementById("welcomeMessage").innerHTML = "Welcome, " + profile.username + "!";
                var accounts = "";
                for (let i = 0; i < profile.bank_accounts.length; i++)
                {
                    var accountId = profile.bank_accounts[i].bank_account_id;
                    var accountType = profile.bank_accounts[i].account_type;
                    accounts += '<div class="account" onclick="toAccountDetails(' + accountId + ')">';
                    accounts += '<h3 class="account-type">' + accountType + '</h3>';
                    accounts += '<p class="account-id">' + accountId + '</p>';
                    accounts += '<p class="account-balance" id="balance' + accountId + '"></p>';
                    accounts += '</div>';
                }
                document.getElementById("accountsList").innerHTML = accounts;
                for (let i = 0; i < profile.bank_accounts.length; i++) loadAccountBalance(profile.bank_accounts[i].bank_account_id);
            }
            else document.getElementById("accountsList").innerHTML = "Unable to load accounts.";
        }
    };
    request.open("GET", "../JSON/profile_" + userId + ".json", true);
    request.send();
}

    const xhr = new XMLHttpRequest();

    xhr.open("GET", "../JSON/profile_4444.json");
    xhr.responseType = "json";

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300)  // Success
        {
            // Success! Access the parsed JSON via xhr.response
            console.log("Data received:", xhr.response);

            const accounts = xhr.response.bank_accounts;    // JSON
            let accountsList = document.querySelector(".accounts-list");    // Content tag in the HTML
            accountsList.innerHTML = "";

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
function loadAccountBalance(accountId)
{
    var request = new XMLHttpRequest();
    request.onreadystatechange = function()
    {
        if (request.readyState == 4 && request.status == 200)
        {
            var accountData = JSON.parse(request.responseText);
            if (accountData.user_id == userId && accountData.bank_account_id == accountId)
            {
                var balance = accountData.opening_balance;
                if (accountData.transactions.length > 0) balance = accountData.transactions[accountData.transactions.length - 1].account_balance;
                document.getElementById("balance" + accountId).innerHTML = accountData.currency + " $" + Number(balance).toFixed(2);
            }
        }
    };
    request.open("GET", "../JSON/transactions_" + accountId + ".json", true);
    request.send();
}

function toAccountDetails(accountId)
{
    window.location.href = "AccountDetails.html?user_id=" + userId + "&account_id=" + accountId;
}
