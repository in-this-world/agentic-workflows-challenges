import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

// Your task data (could read from file, database, etc.)
let tasks = ['1. Write report', '2. Buy milk', '3. Call John'];

const server = new Server(
    {
        name: 'task-stats-server',
        version: '1.0.0',
    },
    {
        capabilities: {
            tools: {},
        },
    }
);

// Tool: Get task statistics
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: 'get_task_stats',
                description: 'Get statistics about tasks (counts by status/priority)',
                inputSchema: {
                    type: 'object',
                    properties: {},
                },
            },
            {
                name: 'get_completion_rate',
                description: 'Calculate task completion percentage',
                inputSchema: {
                    type: 'object',
                    properties: {},
                },
            },
        ],
    };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    if (name === 'get_task_stats') {
        // Calculate stats from tasks
        const stats = {
            total: tasks.length,
            byStatus: {
                todo: tasks.filter(t => t.status === 'todo').length,
                inProgress: tasks.filter(t => t.status === 'in-progress').length,
                done: tasks.filter(t => t.status === 'done').length,
            },
            byPriority: {
                high: tasks.filter(t => t.priority === 'high').length,
                medium: tasks.filter(t => t.priority === 'medium').length,
                low: tasks.filter(t => t.priority === 'low').length,
            },
        };

        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(stats, null, 2),
                },
            ],
        };
    }

    if (name === 'get_completion_rate') {
        const completed = tasks.filter(t => t.status === 'done').length;
        const rate = tasks.length > 0 ? (completed / tasks.length) * 100 : 0;

        return {
            content: [
                {
                    type: 'text',
                    text: `Completion rate: ${rate.toFixed(1)}%`,
                },
            ],
        };
    }

    throw new Error(`Unknown tool: ${name}`);
});

// Start server
const transport = new StdioServerTransport();
await server.connect(transport);