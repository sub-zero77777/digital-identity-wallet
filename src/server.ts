
import express from 'express'
import swaggerUi from 'swagger-ui-express'

import {
  Agent,
  ClaimFormat,
  DidKey,
  W3cCredential,
  w3cDate,
} from '@credo-ts/core'

import { AskarModule } from '@credo-ts/askar'
import { agentDependencies } from '@credo-ts/node'
import { NativeAskar } from '@openwallet-foundation/askar-nodejs'

const agent = new Agent({
  dependencies: agentDependencies,
  modules: {
    askar: new AskarModule({
      askar: NativeAskar,
      enableStorage: true,
      store: {
        id: 'digital-identity-wallet',
        key: 'my-test-wallet-key-123456',
      },
    }),
  },
})

const app = express()
app.use(express.json())

let issuerDid = ''
let issuerDidUrl = ''
let holderDid = ''
let signedCredentialJwt = ''
let studentCredentialSchema: any = null

const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Digital Identity Wallet API',
    version: '1.0.0',
    description: 'DID creation, credential schema, issuance and verification using Credo-TS',
  },
  servers: [{ url: 'http://localhost:3000' }],
  paths: {
    '/wallet/status': {
      get: {
        summary: 'Check wallet status',
        responses: {
          '200': { description: 'Wallet status' },
        },
      },
    },
    '/did/create': {
      post: {
        summary: 'Create Issuer and Holder DIDs',
        responses: {
          '200': { description: 'DIDs created successfully' },
        },
      },
    },
    '/schema/create': {
      post: {
        summary: 'Create Student Credential Schema',
        responses: {
          '200': { description: 'Credential schema created successfully' },
        },
      },
    },
    '/credential/issue': {
      post: {
        summary: 'Issue and sign a student credential',
        responses: {
          '200': { description: 'Credential issued successfully' },
        },
      },
    },
    '/credential/verify': {
      post: {
        summary: 'Verify the signed credential',
        responses: {
          '200': { description: 'Credential verification result' },
        },
      },
    },
  },
}

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument))

app.get('/wallet/status', (_req, res) => {
  res.json({
    status: 'running',
    issuerDIDCreated: !!issuerDid,
    holderDIDCreated: !!holderDid,
    credentialIssued: !!signedCredentialJwt,
    schemaCreated: !!studentCredentialSchema,
  })
})

app.post('/did/create', async (_req, res) => {
  try {
    const issuerResult = await agent.dids.create({
      method: 'key',
      options: {
        createKey: { type: { kty: 'OKP', crv: 'Ed25519' } },
      },
    })

    if (issuerResult.didState.state !== 'finished') {
      throw new Error('Issuer DID creation failed')
    }

    issuerDid = issuerResult.didState.did
    issuerDidUrl =
      issuerDid + '#' + DidKey.fromDid(issuerDid).publicJwk.fingerprint

    const holderResult = await agent.dids.create({
      method: 'key',
      options: {
        createKey: { type: { kty: 'OKP', crv: 'Ed25519' } },
      },
    })

    if (holderResult.didState.state !== 'finished') {
      throw new Error('Holder DID creation failed')
    }

    holderDid = holderResult.didState.did

    res.json({
      message: 'DIDs created successfully',
      issuerDID: issuerDid,
      holderDID: holderDid,
    })
  } catch (error) {
    res.status(500).json({ error: String(error) })
  }
})

app.post('/schema/create', (_req, res) => {
  try {
    studentCredentialSchema = {
      schemaName: 'Student Identity Schema',
      version: '1.0',
      attributes: [
        'studentName',
        'studentId',
        'course',
        'university',
      ],
      createdAt: new Date().toISOString(),
    }

    res.json({
      message: 'Credential schema created successfully',
      schema: studentCredentialSchema,
    })
  } catch (error) {
    res.status(500).json({ error: String(error) })
  }
})

app.post('/credential/issue', async (_req, res) => {
  try {
    if (!issuerDid || !holderDid) {
      return res.status(400).json({
        error: 'Create DIDs first using POST /did/create',
      })
    }

    const credential = W3cCredential.fromJson({
      '@context': ['https://www.w3.org/2018/credentials/v1'],
      type: ['VerifiableCredential', 'StudentIdentity'],
      issuer: issuerDid,
      issuanceDate: w3cDate(Date.now()),
      credentialSubject: {
        id: holderDid,
        studentName: 'Student Demo',
        studentId: '12345',
        course: 'B.Tech CSE',
        university: 'MIT ADT University',
      },
    })

    const signedCredential =
      await agent.w3cCredentials.signCredential<ClaimFormat.JwtVc>({
        format: ClaimFormat.JwtVc,
        credential,
        alg: 'EdDSA',
        verificationMethod: issuerDidUrl,
      })

    signedCredentialJwt = signedCredential.serializedJwt

    res.json({
      message: 'Credential issued and signed successfully',
      credential: signedCredentialJwt,
    })
  } catch (error) {
    res.status(500).json({ error: String(error) })
  }
})

app.post('/credential/verify', async (_req, res) => {
  try {
    if (!signedCredentialJwt || !issuerDid) {
      return res.status(400).json({
        error: 'Issue a credential first using POST /credential/issue',
      })
    }

    const result = await agent.w3cCredentials.verifyCredential({
      credential: signedCredentialJwt,
      trustedIssuers: [{ method: 'did', issuance: issuerDid }],
    })

    res.json({
      verified: result.isValid,
      message: result.isValid
        ? 'Credential is valid!'
        : 'Credential verification failed',
      error: result.isValid ? null : result.error,
    })
  } catch (error) {
    res.status(500).json({ error: String(error) })
  }
})

async function start() {
  await agent.initialize()

  app.listen(3000, () => {
    console.log('Digital Identity Wallet API running')
    console.log('Swagger UI: http://localhost:3000/api-docs')
  })
}

start().catch(console.error)
