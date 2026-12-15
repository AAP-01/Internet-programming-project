var userId = "";
var accountIds = [];
var accountTypes = [];
var accountBalances = [];
var accountsLoaded = 0;
var currency = "CAD";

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


function loadTransferPage()
{
    var token = getCookie("token");
    userId = getCookie("user_id");
    if (token == "" || userId == "")
    {
        window.location.href = "Login.html";
        return;
    }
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
                    document.getElementById("message").innerHTML = "User profile not found.";
                    return;
                }
                for (let i = 0; i < profile.bank_accounts.length; i++)
                {
                    accountIds.push(profile.bank_accounts[i].bank_account_id);
                    accountTypes.push(profile.bank_accounts[i].account_type);
                    accountBalances.push(0);
                }
                accountsLoaded = 0;
                for (let i = 0; i < accountIds.length; i++) loadAccountBalance(accountIds[i], i);
            }
            else document.getElementById("message").innerHTML = "Unable to load your accounts.";
        }
    };
    request.open("GET", "../JSON/profile_" + userId + ".json", true);
    request.send();
}


function loadAccountBalance(accountId, accountIndex)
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
                    accountBalances[accountIndex] = Number(balance);
                }
                else accountBalances[accountIndex] = null;
            }
            else accountBalances[accountIndex] = null;
            accountsLoaded++;
            if (accountsLoaded == accountIds.length) displayAccounts();
        }
    };

    request.open("GET", "../JSON/transactions_" + accountId + ".json", true);
    request.send();
}

function displayAccounts()
{
    var fromOptions = "";
    var toOptions = "";
    var rows = "";
    for (let i = 0; i < accountIds.length; i++)
    {
        if (accountBalances[i] != null)
        {
            var accountLabel = accountTypes[i] + " (" + accountIds[i] + ")";
            fromOptions += '<option value="' + accountIds[i] + '">' + accountLabel + '</option>';
            toOptions += '<option value="' + accountIds[i] + '">' + accountLabel + '</option>';
            rows += "<tr>";
            rows += "<td>" + accountTypes[i] + "</td>";
            rows += "<td>" + accountIds[i] + "</td>";
            rows += "<td>" + formatCurrency(accountBalances[i]) + "</td>";
            rows += "</tr>";
        }
    }
    document.getElementById("fromAccount").innerHTML = fromOptions;
    document.getElementById("toAccount").innerHTML = toOptions;
    document.getElementById("accountList").innerHTML = rows;
    if (accountIds.length == 0 || rows == "") document.getElementById("message").innerHTML = "No accounts are available.";
}

function formatCurrency(amount)
{
    return currency + " $" + Number(amount).toFixed(2);
}

function makeTransfer()
{
    var fromAccount = document.getElementById("fromAccount").value;
    var toAccount = document.getElementById("toAccount").value;
    var amount = Number(document.getElementById("transferAmount").value);
    var fromIndex = -1;
    var toIndex = -1;

    for (let i = 0; i < accountIds.length; i++)
    {
        if (accountIds[i] == fromAccount) fromIndex = i;
        if (accountIds[i] == toAccount) toIndex = i;
    }
    if (fromIndex == -1 || toIndex == -1)
    {
        document.getElementById("message").innerHTML = "Please select both accounts.";
        return;
    }
    if (fromAccount == toAccount)
    {
        document.getElementById("message").innerHTML = "You cannot transfer money to the same account.";
        return;
    }
    if (isNaN(amount) || amount <= 0.01)
    {
        document.getElementById("message").innerHTML = "Please enter an amount greater or equal to '0.01'.";
        return;
    }
    if (accountBalances[fromIndex] == null || accountBalances[toIndex] == null)
    {
        document.getElementById("message").innerHTML = "Unable to load the balance for one of these accounts.";
        return;
    }
    if (amount > accountBalances[fromIndex])
    {
        document.getElementById("message").innerHTML = "Insufficient funds.";
        return;
    }
    window.location.href = "TransferConfirm.html?from=" + fromAccount + "&to=" + toAccount + "&amount=" + amount;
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