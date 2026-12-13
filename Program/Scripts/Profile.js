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
