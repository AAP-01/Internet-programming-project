var userId = "";
var fromAccount = "";
var toAccount = "";
var amount = 0;
var fromBalance = 0;
var toBalance = 0;
var fromCurrency = "";
var toCurrency = "";
var fromAccountType = "";
var toAccountType = "";
var accountsLoaded = 0;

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

function getParameter(parameterName)
{
    var parameters = window.location.search.substring(1).split("&");
    for (let i = 0; i < parameters.length; i++)
    {
        var parameter = parameters[i].split("=");
        if (parameter[0] == parameterName) return decodeURIComponent(parameter[1] || "");
    }
    return "";
}

function loadTransferConfirmation()
{
    var token = getCookie("token");
    userId = getCookie("user_id");
    fromAccount = getParameter("from");
    toAccount = getParameter("to");
    amount = Number(getParameter("amount"));
    if (token == "" || userId == "")
    {
        window.location.href = "Login.html";
        return;
    }
    if (fromAccount == "" || toAccount == "" || isNaN(amount) || amount <= 0)
    {
        window.location.href = "Transfer.html";
        return;
    }
    loadTransferAccounts();
}

function loadTransferAccounts()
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
                    window.location.href = "Login.html";
                    return;
                }
                var toFound = fromFound = false;
                for (let i = 0; i < profile.bank_accounts.length; i++)
                {
                    if (profile.bank_accounts[i].bank_account_id == fromAccount)
                    {
                        fromFound = true;
                        fromAccountType = profile.bank_accounts[i].account_type;
                    }
                    if (profile.bank_accounts[i].bank_account_id == toAccount)
                    {
                        toFound = true;
                        toAccountType = profile.bank_accounts[i].account_type;
                    }
                }
                if (!fromFound || !toFound || fromAccount == toAccount)
                {
                    document.getElementById("message").innerHTML = "Invalid accounts selected.";
                    return;
                }
                accountsLoaded = 0;
                loadAccountBalance(fromAccount, "from");
                loadAccountBalance(toAccount, "to");
            }
            else document.getElementById("message").innerHTML = "Unable to load your accounts.";
        }
    };
    request.open("GET", "../JSON/profile_" + userId + ".json", true);
    request.send();
}

function loadAccountBalance(accountId, accountType)
{
    var request = new XMLHttpRequest();
    request.onreadystatechange = function()
    {
        if (request.readyState == 4)
        {
            if (request.status == 200)
            {
                var accountData = JSON.parse(request.responseText);
                if (accountData.user_id == userId && accountData.bank_account_id == accountId)
                {
                    var balance = accountData.opening_balance;
                    if (accountData.transactions.length > 0) balance = accountData.transactions[accountData.transactions.length - 1].account_balance;
                    if (accountType == "from")
                    {
                        fromBalance = Number(balance);
                        fromCurrency = accountData.currency;
                    }
                    else
                    {
                        toBalance = Number(balance);
                        toCurrency = accountData.currency;
                    }
                }
                else document.getElementById("message").innerHTML = "Unable to load the balance for one of these accounts.";
            }
            else document.getElementById("message").innerHTML = "Unable to load the balance for one of these accounts.";
            accountsLoaded++;
            if (accountsLoaded == 2) displayTransferConfirmation();
        }
    };
    request.open("GET", "../JSON/transactions_" + accountId + ".json", true);
    request.send();
}

function displayTransferConfirmation()
{
    if (document.getElementById("message").innerHTML != "") return;
    if (amount > fromBalance)
    {
        document.getElementById("message").innerHTML = "Insufficient funds.";
        return;
    }
    fromBalance -= amount;
    toBalance += amount;
    document.getElementById("fromAccount").innerHTML = fromAccount;
    document.getElementById("fromAccountType").innerHTML = fromAccountType;
    document.getElementById("fromBalance").innerHTML = formatCurrency(fromBalance, fromCurrency);
    document.getElementById("toAccount").innerHTML = toAccount;
    document.getElementById("toAccountType").innerHTML = toAccountType;
    document.getElementById("toBalance").innerHTML = formatCurrency(toBalance, toCurrency);
    document.getElementById("transferAmount").innerHTML = formatCurrency(amount, fromCurrency);
    document.getElementById("transferDate").innerHTML = new Date().toLocaleDateString();
    var confirmationNumber = Math.floor(1000 + Math.random() * 9000);
    document.getElementById("confirmationNumber").innerHTML = confirmationNumber;
}

function formatCurrency(balance, currency)
{
    return currency + " $" + Number(balance).toFixed(2);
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