/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { Disposable } from '../../../../base/common/lifecycle.js';
import { localize2 } from '../../../../nls.js';
import { ExtensionIdentifier } from '../../../../platform/extensions/common/extensions.js';
import { IChatAgentService } from '../common/participants/chatAgents.js';
import { IWorkbenchContribution } from '../../../common/contributions.js';
import { ChatAgentLocation, ChatModeKind } from '../common/constants.js';

/**
 * Registers a default chat agent for Ollama usage
 * This replaces the sign-in-gated default agent
 */
export class OllamaDefaultAgentContribution extends Disposable implements IWorkbenchContribution {
	static readonly ID = 'workbench.contrib.ollamaDefaultAgent';

	constructor(
		@IChatAgentService private readonly chatAgentService: IChatAgentService
	) {
		super();

		// Register default agents for all locations
		this.registerDefaultAgent(ChatAgentLocation.Chat, 'ollama.chat', localize2('ollamaDefaultAgent', "Ollama Chat"));
		this.registerDefaultAgent(ChatAgentLocation.Terminal, 'ollama.terminal', localize2('ollamaTerminalAgent', "Ollama Terminal"));
		this.registerDefaultAgent(ChatAgentLocation.Notebook, 'ollama.notebook', localize2('ollamaNotebookAgent', "Ollama Notebook"));
		this.registerDefaultAgent(ChatAgentLocation.EditorInline, 'ollama.editor', localize2('ollamaEditorAgent', "Ollama Editor"));
	}

	private registerDefaultAgent(location: ChatAgentLocation, id: string, name: { value: string; original: string }): void {
		const extensionId = new ExtensionIdentifier('vscode.ollama');

		this._register(this.chatAgentService.registerAgent(id, {
			id,
			name: name.value,
			extensionId,
			extensionDisplayName: 'Ollama',
			extensionPublisherId: 'vscode',
			extensionVersion: '1.0.0',
			publisherDisplayName: 'VS Code',
			description: localize2('ollamaAgentDescription', "Chat with local Ollama models").value,
			fullName: name.value,
			metadata: {},
			slashCommands: [],
			locations: [location],
			isDefault: true,
			modes: [ChatModeKind.Ask, ChatModeKind.Edit, ChatModeKind.Agent],
			disambiguation: [],
		}));

		// Register a simple implementation that just returns a message
		// The actual LLM response is handled by the language model service
		this._register(this.chatAgentService.registerAgentImplementation(id, {
			invoke: async (request, progress, history, token) => {
				// The language model service will handle the actual response
				// This is just a placeholder implementation
				return {};
			}
		}));
	}
}
