var allTransactions = [];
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

function getParameter(parameterName)
{
    var query = window.location.search.substring(1);
    var parameters = query.split("&");
    for (let i = 0; i < parameters.length; i++)
    {
        var nameValue = parameters[i].split("=");
        if (nameValue[0] == parameterName) return nameValue[1];
    }
    return "";
}

function loadAccountDetails()
{
    var userId = getParameter("user_id");
    var accountId = getParameter("account_id");
    var token = getCookie("token");
    if (userId == "") userId = getCookie("user_id");
    if (token == "" || userId == "" || accountId == "")
    {
        document.getElementById("message").innerHTML = "Please log in to view account details.";
        window.location.href = "Login.html";
        return;
    }
    var profileRequest = new XMLHttpRequest();
    profileRequest.onreadystatechange = function()
    {
        if (profileRequest.readyState == 4)
        {
            if (profileRequest.status == 200)
            {
                var profile = JSON.parse(profileRequest.responseText);
                var accountFound = false;
                var accountType = "";
                if (profile.user_id == userId)
                {
                    for (var i = 0; i < profile.bank_accounts.length; i++)
                    {
                        if (profile.bank_accounts[i].bank_account_id == accountId)
                        {
                            accountFound = true;
                            accountType = profile.bank_accounts[i].account_type;
                        }
                    }
                }
                if (accountFound == false)
                {
                    document.getElementById("message").innerHTML = "Account not found for this user.";
                    return;
                }
                document.getElementById("accountType").innerHTML = accountType;
                document.getElementById("accountId").innerHTML = accountId;
                loadTransactions(accountId, userId);
            }
            else document.getElementById("message").innerHTML = "User profile not found.";
        }
    };
    profileRequest.open("GET", "../JSON/profile_" + userId + ".json", true);
    profileRequest.send();
}

function loadTransactions(accountId, userId)
{
    var transactionRequest = new XMLHttpRequest();
    transactionRequest.onreadystatechange = function()
    {
        if (transactionRequest.readyState == 4)
        {
            if (transactionRequest.status == 200)
            {
                var transactionData = JSON.parse(transactionRequest.responseText);
                if (transactionData.user_id == userId && transactionData.bank_account_id == accountId)
                {
                    currency = transactionData.currency;
                    allTransactions = transactionData.transactions;
                    var balance = transactionData.opening_balance;
                    if (allTransactions.length > 0) balance = allTransactions[allTransactions.length - 1].account_balance;
                    document.getElementById("accountBalance").innerHTML = formatCurrency(balance);
                    displayTransactions(allTransactions);
                }
                else
                {
                    document.getElementById("accountBalance").innerHTML = "";
                    allTransactions = [];
                    displayTransactions(allTransactions);
                }
            }
            else
            {
                document.getElementById("accountBalance").innerHTML = "";
                allTransactions = [];
                displayTransactions(allTransactions);
            }
        }
    };
    transactionRequest.open("GET", "../JSON/transactions_" + accountId + ".json", true);
    transactionRequest.send();
}

function formatCurrency(amount)
{
    return currency + " $" + Number(amount).toFixed(2);
}

function displayTransactions(transactions)
{
    var transactionList = document.getElementById("transactionList");
    var message = document.getElementById("message");
    var rows = "";
    var displayed = 0;
    for (let i = transactions.length - 1; i >= 0; i--)
    {
        if (displayed < 20)
        {
            rows += "<tr>";
            rows += "<td>" + transactions[i].transaction_date + "</td>";
            rows += "<td>" + transactions[i].description + "</td>";
            rows += "<td>" + transactions[i].transaction_type + "</td>";
            rows += "<td>" + formatCurrency(transactions[i].amount) + "</td>";
            rows += "<td>" + formatCurrency(transactions[i].account_balance) + "</td>";
            rows += "</tr>";
            displayed++;
        }
    }
    transactionList.innerHTML = rows;
    if (displayed == 0) message.innerHTML = "No transactions found.";
    else message.innerHTML = "";
}

function filterTransactions()
{
    var startDate = document.getElementById("startDate").value;
    var endDate = document.getElementById("endDate").value;
    var filteredTransactions = [];
    if (startDate != "" && endDate != "" && startDate > endDate)
    {
        document.getElementById("message").innerHTML = "Start date cannot be after end date.";
        return;
    }
    for (let i = 0; i < allTransactions.length; i++)
    {
        var transactionDate = allTransactions[i].transaction_date;
        if ((startDate == "" || transactionDate >= startDate) && (endDate == "" || transactionDate <= endDate)) filteredTransactions.push(allTransactions[i]);
    }
    displayTransactions(filteredTransactions);
}

function clearFilter()
{
    document.getElementById("startDate").value = "";
    document.getElementById("endDate").value = "";
    displayTransactions(allTransactions);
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