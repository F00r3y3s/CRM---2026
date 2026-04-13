import { ReactRenderer } from "@tiptap/react";
import tippy from "tippy.js";
import Mention from "@tiptap/extension-mention";
import { MentionList } from "@/components/crm/mention-list";
import { getTeammatesAction } from "@/app/actions/collaboration";

export const createMentionExtension = () => {
  return Mention.configure({
    HTMLAttributes: {
      class: "mention-chip",
    },
    suggestion: {
      char: "@",
      items: async ({ query }) => {
        return await getTeammatesAction(query);
      },
      render: () => {
        let component: any;
        let popup: any;

        return {
          onStart: (props) => {
            component = new ReactRenderer(MentionList, {
              props,
              editor: props.editor,
            });

            if (!props.clientRect) {
              return;
            }

            popup = tippy("body", {
              getReferenceClientRect: props.clientRect as any,
              appendTo: () => document.body,
              content: component.element,
              showOnCreate: true,
              interactive: true,
              trigger: "manual",
              placement: "bottom-start",
            });
          },

          onUpdate(props) {
            component.updateProps(props);

            if (!props.clientRect) {
              return;
            }

            popup[0].setProps({
              getReferenceClientRect: props.clientRect as any,
            });
          },

          onKeyDown(props) {
            if (props.event.key === "Escape") {
              popup[0].hide();
              return true;
            }

            return component?.ref?.onKeyDown(props);
          },

          onExit() {
            if (popup && popup[0]) {
              popup[0].destroy();
            }
            if (component) {
              component.destroy();
            }
          },
        };
      },
    },
  });
};
