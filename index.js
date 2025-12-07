const express = require("express")
const cors = require("cors")
const bodyParser = require("body-parser")
const { default: Lithic } = require("lithic")

const app = express()
app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))

const lithic = new Lithic({
    apiKey: "8027b2de-e5cd-405f-92e9-e8dd702e8f9a",
    environment: "sandbox",
})

app.get("/create-account", async (req, res) => {
    try {
        const dummyUser = {
            first_name: "avish",
            last_name: "User",
            email: "avishshiroya@gmail.com",
            phone_number: "+919601458205", // Required field
        };

        // --------------- Create Lithic Account ---------------
        const account = await lithic.accountHolders.create({
            beneficial_owner_entities: [],
            beneficial_owner_individuals: [], // Should be an array
            first_name: dummyUser.first_name,
            last_name: dummyUser.last_name,
            email: dummyUser.email,
            phone_number: dummyUser.phone_number,
            address: {
                address1: "123 Test Street", // Use address1, not line1
                city: "Test City",
                state: "NY",
                postal_code: "10001",
                country: "USA", // Use "USA" not "US"
            },
            individual: {
                dob: "2004-01-01",
            },
            kyc_exemption_type: "AUTHORIZED_USER", // Required for sandbox
            tos_timestamp: new Date().toISOString(),
            workflow: "KYC_EXEMPT",
        });
        console.log(account)
        const accountToken = account.account_token;

        // --------------- Create Card for this Account ---------------
        const card = await lithic.cards.create({
            type: "VIRTUAL", // VIRTUAL | PHYSICAL
            account_token: accountToken,
            memo: "User Primary Card",
            spend_limit: 100000, // $1000 (in cents)
            spend_limit_duration: "MONTHLY",
            state: "OPEN",
        });

        return res.json({
            success: true,
            message: "Account and card created successfully",
            account,
            card,
        });
    } catch (error) {
        console.error("Error creating account:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to create account",
            error: error.message,
        });
    }
})

app.get("/create-transaction", async (req, res) => {
    try {
        const authorization = await lithic.transactions.simulateAuthorization({
            amount: 100,
            // : "284f78eb-0bd6-49eb-b4d3-35e7ef036515",
            descriptor: "TEST STORE",
            // merchant: {
            //     category_code: "5812",
            //     country: "US",
            //     id: "m12345",
            //     acceptance_channel: "ECOMMERCE",
            // },
            pan:"4111111693706783",
            
        });
        return res.status(200).send(authorization)
    } catch (error) {
        console.log(error);
        throw error
    }
})

app.listen(8080, () => {
    console.log("SERVER STARTED on port 8080")
})