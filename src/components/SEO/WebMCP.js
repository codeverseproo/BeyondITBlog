import React from 'react';
import siteMetadata from '@/src/utils/siteMetaData';

export default function WebMCP() {
    const mcpData = {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "name": siteMetadata.title,
        "description": siteMetadata.description,
        "tools": [
            {
                "name": "search_articles",
                "description": "Search for blog posts and articles on BeyondIT.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "query": {
                            "type": "string",
                            "description": "Keywords to search for"
                        }
                    },
                    "required": ["query"]
                }
            },
            {
                "name": "browse_category",
                "description": "Browse articles within a specific category.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "category": {
                            "type": "string",
                            "description": "The category slug to browse"
                        }
                    },
                    "required": ["category"]
                }
            }
        ]
    };

    return (
        <script
            type="application/model-context+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(mcpData) }}
        />
    );
}
