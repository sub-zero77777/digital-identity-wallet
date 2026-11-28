\# Digital Identity Wallet using Credo-TS



\## Project Overview

This project implements a basic Digital Identity Wallet using Credo-TS. It demonstrates Decentralized Identifier (DID) creation, credential schema creation, Verifiable Credential issuance, cryptographic signing, and credential verification.



The project uses Node.js, TypeScript, Credo-TS, Askar wallet storage, Express.js, and Swagger UI.



\## Features

\- Create Issuer and Holder DIDs using the did:key method.

\- Create a Student Identity credential schema.

\- Issue a W3C Verifiable Credential.

\- Sign credentials using EdDSA.

\- Verify signed credentials.

\- REST API endpoints for wallet operations.

\- API testing through Swagger UI.



\## Technologies Used

\- Node.js

\- TypeScript

\- Credo-TS

\- Askar

\- Express.js

\- Swagger UI

\- Ed25519 / EdDSA

\- W3C Verifiable Credentials

\- Git and GitHub



\## API Endpoints



| Method | Endpoint | Description |

|---|---|---|

| GET | `/wallet/status` | Check wallet status |

| POST | `/did/create` | Create Issuer and Holder DIDs |

| POST | `/schema/create` | Create Student Credential Schema |

| POST | `/credential/issue` | Issue and sign a credential |

| POST | `/credential/verify` | Verify a signed credential |



\## Workflow

1\. Initialize the wallet and Credo-TS agent.

2\. Create Issuer and Holder DIDs.

3\. Create a student credential schema.

4\. Generate a Verifiable Credential.

5\. Sign the credential using EdDSA.

6\. Verify the credential.

7\. Test the APIs using Swagger UI.



\## Installation and Setup



\### 1. Clone the repository

```bash

git clone https://github.com/sub-zero77777/digital-identity-wallet.git

cd digital-identity-wallet

```



\### 2. Install dependencies

```bash

npm install

```



\### 3. Run the API server

Run the command configured in your project's package.json for starting the server.



\### 4. Open Swagger UI

Visit:

http://localhost:3000/api-docs



\## Verification

The credential verification endpoint returns a verification result indicating whether the credential passed the verification process.



\## Disclaimer

This project is a demonstration of decentralized identity and Verifiable Credential functionality. It is not intended for production use.

