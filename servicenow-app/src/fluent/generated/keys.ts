import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '7fe9143a8528437f897e6a9e5c6c1421'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '910f36fbb7e94fd09ca3529d60183352'
                    }
                }
            }
        }
    }
}
