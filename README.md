# Zeest Media MCP

**Bring ZM Newswire directly into your AI assistant.**

Zeest Media MCP is a Model Context Protocol (MCP) server that connects AI assistants and MCP-compatible applications with Zeest Media's press release distribution platform, **ZM Newswire**.

It provides a standardized way for AI applications to communicate with the platform, access supported services, and interact with press release workflows without requiring users to navigate the dashboard for every operation.

## Overview

The project bridges AI assistants and the ZM Newswire platform using the [Model Context Protocol](https://modelcontextprotocol.io/).

Instead of manually navigating the platform, users can interact with supported services through natural language using MCP-compatible AI applications.

### Key Capabilities

- **AI Integration:** Connect MCP-compatible AI assistants with ZM Newswire.
- **Press Release Workflows:** Enable AI-assisted press release operations through available MCP tools.
- **API Integration:** Communicate with the existing Zeest Media platform through structured API requests.
- **Authentication:** Support authenticated access to customer-specific services.
- **Standardized Communication:** Use MCP for structured interaction between AI applications and platform services.
- **Extensible Architecture:** Add new tools and capabilities as the platform evolves.

## Architecture

The server is designed to integrate with the existing Zeest Media application rather than duplicate its business logic.

```text
AI Assistant
     |
     | MCP Protocol
     |
Zeest Media MCP Server
     |
     | Authentication & API
     |
ZM Newswire Platform
     |
     | Existing Business Logic
     |
Database & Press Release Services
```

## Technology Stack

- Node.js
- TypeScript
- Model Context Protocol (MCP)
- MCP TypeScript SDK
- HTTP / Streamable HTTP transport
- REST API
- Existing Zeest Media authentication and backend services

## Authentication

The integration is designed to work with authenticated Zeest Media customer accounts.

The proposed OAuth 2.1 authorization flow allows users to:

1. Connect their AI application.
2. Sign in using their Zeest Media account.
3. Authorize access to the requested services.
4. Allow the AI assistant to perform permitted operations.

Access is tied to the authenticated customer account rather than relying on manually shared credentials.

## MCP Tools

The server architecture supports exposing platform functionality as individual MCP tools.

Potential tool categories include:

| Category | Purpose |
|---|---|
| Pricing | Retrieve press release distribution pricing |
| Validation | Validate press release information |
| Drafts | Create and manage press release drafts |
| Orders | Create and manage distribution orders |
| Submission | Submit press releases for distribution |
| Reports | Retrieve publication and distribution reports |

*Available tools depend on the implementation and enabled platform APIs.*

## Project Structure

The MCP integration is designed to remain modular, separating protocol handling, authentication, and business operations.

```text
zeest-media-mcp/
├── src/
│   ├── mcp/
│   │   ├── server.ts
│   │   └── tools/
│   ├── auth/
│   ├── lib/
│   └── index.ts
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Development

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/zeest-media-mcp.git
cd zeest-media-mcp
```

Install dependencies:

```bash
npm install
```

Configure environment variables using the provided `.env.example` file.

Start the development server:

```bash
npm run dev
```

Build the project:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

*Refer to the project's configuration files for the actual scripts and required environment variables.*

## Integration

Zeest Media MCP is intended to make ZM Newswire functionality accessible from MCP-compatible AI clients.

The goal is to let users interact with press release distribution services through conversational interfaces instead of relying exclusively on traditional dashboard workflows.

## About Zeest Media

[Zeest Media](https://zeestmedia.com/) provides digital marketing, web development, SEO, and media distribution solutions.

[ZM Newswire](https://zmnewswire.com/) is its press release distribution platform, helping businesses and brands distribute announcements and improve their online visibility.

## License

See the repository's license file for usage and distribution terms.
